const express = require("express");
const User = require("../models/User");
const asyncHandler = require("../asyncHandler");
const schemas = require("../validation");

const router = express.Router();

const update = async (req, res, change) => {
  const user = await User.findByIdAndUpdate(req.user._id, change, { returnDocument: "after" });
  res.json({ success: true, achievements: user.achievements });
};

router.get("/", (req, res) => res.json({ success: true, achievements: req.user.achievements }));

router.post("/", asyncHandler(async (req, res) => {
  const { achievement } = schemas.achievement.parse(req.body);
  await update(req, res, { $addToSet: { achievements: achievement } });
}));

router.delete("/:achievement", asyncHandler(async (req, res) => {
  await update(req, res, { $pull: { achievements: req.params.achievement } });
}));

module.exports = router;
