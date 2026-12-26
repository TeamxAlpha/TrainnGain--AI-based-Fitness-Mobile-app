const ACTIVITY_MULTIPLIER = { low: 1.2, moderate: 1.55, high: 1.9 };
const GOAL_CHANGE = { lose: -500, maintain: 0, gain: 500 };

/** Daily calories from the Mifflin-St Jeor formula. */
export const getCalorieTarget = ({ age, weight, height, sex, activity, goal }) => {
  const resting = 10 * Number(weight) + 6.25 * Number(height) - 5 * Number(age) + (sex === "male" ? 5 : -161);
  const maintenance = resting * ACTIVITY_MULTIPLIER[activity];
  return {
    resting: Math.round(resting),
    maintenance: Math.round(maintenance),
    target: Math.round(maintenance + GOAL_CHANGE[goal]),
  };
};
