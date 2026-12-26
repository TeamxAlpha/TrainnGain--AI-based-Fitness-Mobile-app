const express = require("express");
const helmet = require("helmet");
const { TRUST_PROXY } = require("./config");
const requireAuth = require("./middleware/requireAuth");
const { notFound, errorHandler } = require("./middleware/errors");

const app = express();
// How many proxies the host puts in front of the server, so req.ip is the visitor
app.set("trust proxy", TRUST_PROXY);
app.use(helmet());
app.use(express.json({ limit: "100kb" }));

app.get("/health", (req, res) => res.json({ success: true }));
app.use("/auth", require("./routes/auth"));

// Everything below needs a valid login. Routes use req.user, never an ID or
// email supplied by the client, so users can only reach their own data.
app.use(requireAuth);
app.use("/me", require("./routes/me"));
app.use("/custom-plans", require("./routes/customPlans"));
app.use("/goals", require("./routes/goals"));
app.use("/achievements", require("./routes/achievements"));
app.use("/workouts", require("./routes/workouts"));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
