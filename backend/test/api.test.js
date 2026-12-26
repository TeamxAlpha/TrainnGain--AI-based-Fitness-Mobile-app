const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

// Set before loading the app, so tests can never reach the real database.
process.env.MONGODB_URI = "mongodb://unused.invalid";
process.env.JWT_SECRET = "test-secret-that-is-at-least-32-characters";

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");
const CustomPlan = require("../src/models/CustomPlan");
const Workout = require("../src/models/Workout");

const profile = { name: "Ali", password: "password123", age: "23", weight: "72", gender: "Male" };
const exercise = { id: "10", name: "JUMPING JACKS", image: "https://example.com/a.gif", sets: 12 };
let mongo;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), CustomPlan.init(), Workout.init()]);
});
after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
beforeEach(() => Promise.all([User.deleteMany(), CustomPlan.deleteMany(), Workout.deleteMany()]));

const register = (email, extra) => request(app).post("/auth/register").send({ ...profile, email, ...extra });
const login = (email, password = profile.password) => request(app).post("/auth/login").send({ email, password });
const as = (token) => (method, path) => request(app)[method](path).set("Authorization", `Bearer ${token}`);
// Skips the auth routes, which allow only 30 requests in 15 minutes
const newUser = async (email) => {
  const user = await User.create({ ...profile, email, password: await bcrypt.hash(profile.password, 4) });
  return as(jwt.sign({}, process.env.JWT_SECRET, { subject: user.id }));
};

test("signup succeeds and never returns the password", async () => {
  const { body } = await register("Ali@Example.com").expect(201);
  assert.equal(body.success, true);
  assert.equal(body.data.email, "ali@example.com");
  assert.equal(JSON.stringify(body).includes("password"), false);
});

test("signup rejects duplicates and bad input with a readable message", async () => {
  await register("a@example.com").expect(201);
  assert.match((await register("a@example.com").expect(409)).body.message, /already exists/);
  assert.match((await register("b@example.com", { password: "short" }).expect(400)).body.message, /8 characters/);
  assert.match((await register("b@example.com", { age: "" }).expect(400)).body.message, /13/);
  assert.match((await register("not-an-email").expect(400)).body.message, /valid email/);
});

test("login rejects wrong passwords and query injection", async () => {
  await register("a@example.com").expect(201);
  await login("a@example.com", "wrong-password").expect(401);
  await login("nobody@example.com").expect(401);
  await login({ $ne: null }).expect(400);
});

test("private routes need a valid token", async () => {
  for (const path of ["/me", "/custom-plans", "/goals", "/achievements", "/workouts"]) {
    await request(app).get(path).expect(401);
    await as("forged")("get", path).expect(401);
  }
  const id = String(new mongoose.Types.ObjectId());
  await as(jwt.sign({ sub: id }, "a-different-secret-also-32-characters-long"))("get", "/me").expect(401);
  await as(jwt.sign({ sub: id }, process.env.JWT_SECRET))("get", "/me").expect(401); // deleted user
});

test("profile update cannot change the password or email", async () => {
  const api = await newUser("a@example.com");
  const { body } = await api("patch", "/me").send({ weight: 70, password: "hacked123", email: "x@example.com" }).expect(200);
  assert.equal(body.data.weight, 70);
  assert.equal(body.data.email, "a@example.com");
  await login("a@example.com").expect(200);
});

test("two users can add the same exercise, and deleting affects only one", async () => {
  const [a, b] = [await newUser("a@example.com"), await newUser("b@example.com")];
  assert.deepEqual((await a("get", "/custom-plans").expect(200)).body.data, []);
  await a("post", "/custom-plans").send({ exercise }).expect(201);
  await b("post", "/custom-plans").send({ exercise }).expect(201);
  await a("post", "/custom-plans").send({ exercise }).expect(409);

  await a("delete", "/custom-plans/10").expect(200);
  await a("delete", "/custom-plans/10").expect(404);
  await a("delete", "/custom-plans/abc").expect(400);
  assert.equal((await b("get", "/custom-plans")).body.data.length, 1);
});

test("goals belong to one user", async () => {
  const [a, b] = [await newUser("a@example.com"), await newUser("b@example.com")];
  const { body } = await a("post", "/goals").send({ goal: "Run 5km" }).expect(201);
  await b("delete", `/goals/${body.data._id}`);
  assert.equal((await a("get", "/goals")).body.goals.length, 1);
  await a("delete", `/goals/${body.data._id}`).expect(200);
  assert.equal((await a("get", "/goals")).body.goals.length, 0);
});

test("achievements are saved", async () => {
  const api = await newUser("a@example.com");
  await api("post", "/achievements").send({ achievement: "First workout" }).expect(200);
  assert.deepEqual((await api("get", "/achievements")).body.achievements, ["First workout"]);
  assert.deepEqual((await api("delete", "/achievements/First%20workout")).body.achievements, []);
});

test("goals can be marked achieved and undone, only by their owner", async () => {
  const [a, b] = [await newUser("a@example.com"), await newUser("b@example.com")];
  const path = `/goals/${(await a("post", "/goals").send({ goal: "Run 5km" })).body.data._id}`;
  await b("patch", path).send({ isAchieved: true }).expect(404);
  await a("patch", path).send({ isAchieved: "yes" }).expect(400);
  await a("patch", "/goals/not-an-id").send({ isAchieved: true }).expect(400);
  assert.equal((await a("patch", path).send({ isAchieved: true }).expect(200)).body.data.isAchieved, true);
  assert.equal((await a("get", "/goals")).body.goals[0].isAchieved, true);
  assert.equal((await a("patch", path).send({ isAchieved: false }).expect(200)).body.data.isAchieved, false);
});

const workout = { clientId: "w1", name: "FULL BODY", exercises: ["JUMPING JACKS", "PLANK"], durationSeconds: 1800 };

test("workouts are saved with calories based on the user's weight", async () => {
  const [a, b] = [await newUser("a@example.com"), await newUser("b@example.com")];
  const { body } = await a("post", "/workouts").send({ ...workout, calories: 99999 }).expect(201);
  assert.equal(body.data.calories, 155); // 4.3 x 72 kg x 0.5 h
  const { data } = (await a("get", "/workouts").expect(200)).body;
  assert.equal(data.length, 1);
  assert.deepEqual(data[0].exercises, workout.exercises);
  assert.equal((await b("get", "/workouts")).body.data.length, 0);
});

test("retrying a workout save does not store it twice", async () => {
  const [a, b] = [await newUser("a@example.com"), await newUser("b@example.com")];
  const first = await a("post", "/workouts").send(workout).expect(201);
  const retry = await a("post", "/workouts").send(workout).expect(200);
  assert.equal(retry.body.data.id, first.body.data.id);
  await b("post", "/workouts").send(workout).expect(201);
  assert.equal((await a("get", "/workouts")).body.data.length, 1);
});

test("workouts reject bad input and list the last year, newest first", async () => {
  const api = await newUser("a@example.com");
  await api("post", "/workouts").send({ ...workout, exercises: [] }).expect(400);
  await api("post", "/workouts").send({ ...workout, durationSeconds: 999999 }).expect(400);
  await api("post", "/workouts").send({ ...workout, clientId: "old" });
  await api("post", "/workouts").send({ ...workout, clientId: "week" });
  await api("post", "/workouts").send({ ...workout, clientId: "now", name: "NOW" });
  await Workout.updateOne({ clientId: "old" }, { date: new Date("2020-01-01") });
  await Workout.updateOne({ clientId: "week" }, { date: new Date(Date.now() - 7 * 86400000) });
  const { data } = (await api("get", "/workouts")).body;
  assert.deepEqual(data.map((w) => w.name), ["NOW", "FULL BODY"]);
});

// Keep last: they use up the limits for this test run
test("wrong passwords block that account only", async () => {
  for (let i = 0; i < 10; i += 1) await login("victim@example.com").expect(401);
  assert.match((await login(" Victim@example.com").expect(429)).body.message, /15 minutes/);
  await login("other@example.com").expect(401);
});

test("too many attempts from one visitor are blocked", async () => {
  let response;
  for (let i = 0; i < 31; i += 1) response = await login(`user${i}@example.com`);
  assert.equal(response.status, 429);
});
