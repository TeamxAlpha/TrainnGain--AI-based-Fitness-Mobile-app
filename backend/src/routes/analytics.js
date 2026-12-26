const express = require("express");

const router = express.Router();

router.get("/performance", (req, res) => {
  const { workouts } = req.user;
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

  const monthlyProgress = workouts
    .filter((w) => w.date >= oneMonthAgo)
    .map((w) => ({
      date: w.date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: w.caloriesBurned || w.duration || 0,
    }));
  const averageDuration = workouts.length
    ? workouts.reduce((total, w) => total + w.duration, 0) / workouts.length
    : 0;

  res.json({ success: true, monthlyProgress, averageDuration });
});

module.exports = router;
