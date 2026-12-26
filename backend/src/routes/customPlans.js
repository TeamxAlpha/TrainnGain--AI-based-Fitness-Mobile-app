const express = require("express");
const CustomPlan = require("../models/CustomPlan");
const asyncHandler = require("../asyncHandler");
const schemas = require("../validation");

const router = express.Router();

router.get("/", asyncHandler(async (req, res) => {
  res.json({ success: true, data: await CustomPlan.find({ email: req.user.email }) });
}));

router.post("/", asyncHandler(async (req, res) => {
  const { exercise } = schemas.customPlan.parse(req.body);
  try {
    const plan = await CustomPlan.create({ email: req.user.email, exercise });
    res.status(201).json({ success: true, data: plan });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "This exercise is already in your plan." });
    }
    throw error;
  }
}));

router.delete("/:exerciseId", asyncHandler(async (req, res) => {
  const deleted = await CustomPlan.findOneAndDelete({
    email: req.user.email,
    "exercise.id": req.params.exerciseId,
  });
  if (!deleted) {
    return res.status(404).json({ success: false, message: "Exercise not found in your plan." });
  }
  res.json({ success: true });
}));

module.exports = router;
