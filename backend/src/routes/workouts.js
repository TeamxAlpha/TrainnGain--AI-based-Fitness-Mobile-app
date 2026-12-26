const express = require("express");
const Workout = require("../models/Workout");
const asyncHandler = require("../asyncHandler");
const estimateCalories = require("../calories");
const schemas = require("../validation");

const HISTORY_DAYS = 365;
const DAY_MS = 24 * 60 * 60 * 1000;

const router = express.Router();

// The last year of workouts, newest first. The app works out weeks and streaks,
// because those depend on the phone's time zone.
router.get("/", asyncHandler(async (req, res) => {
  const since = new Date(Date.now() - HISTORY_DAYS * DAY_MS);
  const workouts = await Workout.find({ user: req.user._id, date: { $gte: since } }).sort({ date: -1 });
  res.json({ success: true, data: workouts.map((workout) => workout.toPublic()) });
}));

router.post("/", asyncHandler(async (req, res) => {
  const input = schemas.workout.parse(req.body);
  try {
    const workout = await Workout.create({
      ...input,
      user: req.user._id,
      calories: estimateCalories(req.user.weight, input.durationSeconds),
    });
    res.status(201).json({ success: true, data: workout.toPublic() });
  } catch (error) {
    if (error.code !== 11000) throw error;
    // A retry of a save that had already worked
    const existing = await Workout.findOne({ user: req.user._id, clientId: input.clientId });
    res.json({ success: true, data: existing.toPublic() });
  }
}));

module.exports = router;
