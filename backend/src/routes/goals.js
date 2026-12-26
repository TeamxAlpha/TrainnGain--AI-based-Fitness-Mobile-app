const express = require("express");
const User = require("../models/User");
const asyncHandler = require("../asyncHandler");
const schemas = require("../validation");

const router = express.Router();

router.get("/", (req, res) => res.json({ success: true, goals: req.user.goals }));

router.post("/", asyncHandler(async (req, res) => {
  const { goal } = schemas.goal.parse(req.body);
  const user = await User.findByIdAndUpdate(req.user._id, { $push: { goals: { goal } } }, { returnDocument: "after" });
  res.status(201).json({ success: true, data: user.goals.at(-1) });
}));

router.delete("/:goalId", asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { goals: { _id: req.params.goalId } } });
  res.json({ success: true });
}));

module.exports = router;
