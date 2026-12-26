const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");
const User = require("../models/User");
const { JWT_SECRET } = require("../config");
const asyncHandler = require("../asyncHandler");
const schemas = require("../validation");

const router = express.Router();

const limitOptions = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts. Please try again in 15 minutes." },
};

// Slows down password guessing: first per visitor, then per account, which also
// covers guesses that come from many addresses.
router.use(rateLimit({ ...limitOptions, limit: 30 }));
const accountLimit = rateLimit({
  ...limitOptions,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => String(req.body?.email).trim().toLowerCase(),
});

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

router.post("/login", accountLimit, asyncHandler(async (req, res) => {
  const { email, password } = schemas.login.parse(req.body);
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  const token = jwt.sign({}, JWT_SECRET, { subject: user.id, expiresIn: "7d" });
  res.json({ success: true, token, user: user.toPublic() });
}));

module.exports = router;
