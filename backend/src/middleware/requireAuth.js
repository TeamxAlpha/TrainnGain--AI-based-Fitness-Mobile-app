const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { JWT_SECRET } = require("../config");
const asyncHandler = require("../asyncHandler");

module.exports = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  let userId;
  try {
    if (scheme === "Bearer") {
      userId = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] }).sub;
    }
  } catch {
    // Expired or forged token: handled below as not logged in
  }

  const user = userId && (await User.findById(userId));
  if (!user) {
    return res.status(401).json({ success: false, message: "Please log in to continue." });
  }
  req.user = user;
  next();
});
