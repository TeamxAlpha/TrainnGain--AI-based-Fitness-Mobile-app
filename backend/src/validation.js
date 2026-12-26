const { z } = require("zod");

const text = (label, max) =>
  z.string(`${label} is required.`).trim().min(1, `${label} is required.`).max(max, `${label} is too long.`);

const email = z.string("Email is required.").trim().toLowerCase().pipe(z.email("Please enter a valid email address."));

const profile = {
  name: text("Name", 100),
  age: z.coerce.number("Age must be a number.").int("Age must be a whole number.")
    .min(13, "You must be at least 13 years old.").max(120, "Please enter a valid age."),
  weight: z.coerce.number("Weight must be a number.")
    .min(20, "Please enter a valid weight in kg.").max(500, "Please enter a valid weight in kg."),
  gender: text("Gender", 30),
};

const register = z.object({
  ...profile,
  email,
  // bcrypt ignores everything after 72 bytes
  password: z.string("Password is required.").min(8, "Password must be at least 8 characters.")
    .refine((value) => Buffer.byteLength(value) <= 72, "Password is too long."),
});

const login = z.object({ email, password: z.string("Password is required.").min(1, "Password is required.") });

// Unknown fields are dropped, so a password or email cannot be changed here.
const updateProfile = z.object(profile).partial();

const customPlan = z.object({
  exercise: z.object({
    id: z.coerce.number("Invalid exercise.").int("Invalid exercise."),
    name: text("Exercise name", 100),
    image: z.url("Invalid exercise image."),
    sets: z.coerce.number("Invalid number of sets.").int("Invalid number of sets.").min(1, "Invalid number of sets.").max(1000, "Invalid number of sets."),
  }, "Exercise is required."),
});

const workout = z.object({
  clientId: text("Workout ID", 60),
  name: text("Workout name", 100),
  exercises: z.array(text("Exercise name", 100), "Exercises are required.").min(1, "Complete at least one exercise.").max(100, "Too many exercises."),
  durationSeconds: z.number("Duration is required.").int("Invalid duration.").min(1, "Invalid duration.").max(5 * 60 * 60, "Workouts can be up to 5 hours long."),
});

const goal = z.object({ goal: text("Goal", 200) });
const goalStatus = z.object({ isAchieved: z.boolean("isAchieved must be true or false.") });
const achievement = z.object({ achievement: text("Achievement", 200) });

module.exports = { register, login, updateProfile, customPlan, workout, goal, goalStatus, achievement };
