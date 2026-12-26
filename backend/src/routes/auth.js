const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");
const User = require("../models/User");
const { JWT_SECRET } = require("../config");
const asyncHandler = require("../asyncHandler");
const schemas = require("../validation");

const router = express.Router();

// Slows down password guessing
router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many attempts. Please try again in 15 minutes." },
  })
);

router.post("/register", asyncHandler(async (req, res) => {
  const { password, ...profile } = schemas.register.parse(req.body);
  try {
    const user = await User.create({ ...profile, password: await bcrypt.hash(password, 10) });
    res.status(201).json({ success: true, data: user.toPublic() });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "An account with this email already exists." });
    }
    throw error;
  }
}));

router.post("/login", asyncHandler(async (req, res) => {
  const { email, password } = schemas.login.parse(req.body);
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  const token = jwt.sign({}, JWT_SECRET, { subject: user.id, expiresIn: "7d" });
  res.json({ success: true, token, user: user.toPublic() });
}));

module.exports = router;
