const mongoose = require("mongoose");

const customPlanSchema = new mongoose.Schema(
  {
    email: { type: String, required: true },
    exercise: {
      id: { type: Number, required: true },
      image: String,
      name: { type: String, required: true },
      sets: { type: Number, required: true },
    },
  },
  { collection: "CustomPlan" }
);

// Each user can add an exercise once; different users can add the same one.
customPlanSchema.index({ email: 1, "exercise.id": 1 }, { unique: true });

module.exports = mongoose.model("CustomPlan", customPlanSchema);
