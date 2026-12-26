const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    // Left out of query results unless asked for with .select("+password")
    password: { type: String, required: true, select: false },
    age: { type: Number, required: true },
    weight: { type: Number, required: true },
    gender: { type: String, required: true },
    workouts: [
      {
        date: { type: Date, default: Date.now },
        caloriesBurned: { type: Number, default: 0 },
        duration: { type: Number, default: 0 }, // in minutes
      },
    ],
    goals: [
      {
        goal: { type: String, required: true },
        isAchieved: { type: Boolean, default: false },
      },
    ],
    achievements: [String],
  },
  { collection: "UserInfo" }
);

userSchema.methods.toPublic = function () {
  const { id, name, email, age, weight, gender } = this;
  return { id, name, email, age, weight, gender };
};

module.exports = mongoose.model("UserInfo", userSchema);
