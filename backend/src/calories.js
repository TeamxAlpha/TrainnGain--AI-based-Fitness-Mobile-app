// Energy use of moderate circuit training relative to resting (MET).
const CIRCUIT_TRAINING_MET = 4.3;

/** Estimated calories burned: MET x weight in kg x hours. */
module.exports = (weightKg, durationSeconds) =>
  Math.round((CIRCUIT_TRAINING_MET * weightKg * durationSeconds) / 3600);
