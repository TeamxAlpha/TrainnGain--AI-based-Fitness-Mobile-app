const mongoose = require("mongoose");

const workoutSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "UserInfo", required: true },
    // Made by the app for each workout, so retrying a save cannot store it twice
    clientId: { type: String, required: true },
    name: { type: String, required: true },
    exercises: { type: [String], required: true },
    durationSeconds: { type: Number, required: true },
    calories: { type: Number, required: true },
    date: { type: Date, default: Date.now },
  },
  { collection: "Workout" }
);

workoutSchema.index({ user: 1, clientId: 1 }, { unique: true });
workoutSchema.index({ user: 1, date: -1 });

workoutSchema.methods.toPublic = function () {
  const { id, name, exercises, durationSeconds, calories, date } = this;
  return { id, name, exercises, durationSeconds, calories, date };
};

module.exports = mongoose.model("Workout", workoutSchema);
