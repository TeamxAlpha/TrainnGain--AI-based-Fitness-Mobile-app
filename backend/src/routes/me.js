const express = require("express");
const asyncHandler = require("../asyncHandler");
const schemas = require("../validation");

const router = express.Router();

router.get("/", (req, res) => res.json({ success: true, data: req.user.toPublic() }));

router.patch("/", asyncHandler(async (req, res) => {
  req.user.set(schemas.updateProfile.parse(req.body));
  await req.user.save();
  res.json({ success: true, data: req.user.toPublic() });
}));

module.exports = router;
