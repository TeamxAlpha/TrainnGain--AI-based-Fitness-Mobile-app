const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

// Set before loading the app, so tests can never reach the real database.
process.env.MONGODB_URI = "mongodb://unused.invalid";
process.env.JWT_SECRET = "test-secret-that-is-at-least-32-characters";

const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");
const CustomPlan = require("../src/models/CustomPlan");

const profile = { name: "Ali", password: "password123", age: "23", weight: "72", gender: "Male" };
const exercise = { id: "10", name: "JUMPING JACKS", image: "https://example.com/a.gif", sets: 12 };
let mongo;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), CustomPlan.init()]);
});
after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
beforeEach(() => Promise.all([User.deleteMany(), CustomPlan.deleteMany()]));

const register = (email, extra) => request(app).post("/auth/register").send({ ...profile, email, ...extra });
const login = (email, password = profile.password) => request(app).post("/auth/login").send({ email, password });
const as = (token) => (method, path) => request(app)[method](path).set("Authorization", `Bearer ${token}`);
const newUser = async (email) => {
  await register(email).expect(201);
  return as((await login(email).expect(200)).body.token);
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
  for (const path of ["/me", "/custom-plans", "/goals", "/achievements", "/analytics/performance"]) {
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

test("analytics uses the last month of saved workouts", async () => {
  const api = await newUser("a@example.com");
  await User.updateOne({}, { workouts: [{ duration: 20, caloriesBurned: 100 }, { duration: 40, date: new Date("2020-01-01") }] });
  const { body } = await api("get", "/analytics/performance").expect(200);
  assert.equal(body.averageDuration, 30);
  assert.deepEqual(body.monthlyProgress.map((p) => p.value), [100]);
});
