const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

// Uses the calendar rather than 24-hour steps, so clock changes don't shift days.
const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Whole minutes, at least 1. Totals add these up, so they always match the list. */
export const getMinutes = (workout) => Math.max(1, Math.round(workout.durationSeconds / 60));

const sum = (workouts, getValue) => workouts.reduce((total, workout) => total + getValue(workout), 0);

const summarise = (workouts) => ({
  workouts: workouts.length,
  minutes: sum(workouts, getMinutes),
  calories: sum(workouts, (workout) => workout.calories),
});

/** One entry per day for the last `count` days, oldest first. */
export const getDailyTotals = (workouts, now, count = 7) =>
  Array.from({ length: count }, (_, index) => {
    const date = addDays(now, index - count + 1);
    const onDay = workouts.filter((workout) => startOfDay(new Date(workout.date)).getTime() === date.getTime());
    return { date, ...summarise(onDay) };
  });

/** Totals since Monday. */
export const getWeekSummary = (workouts, now) => {
  const monday = addDays(now, -((now.getDay() + 6) % 7));
  return summarise(workouts.filter((workout) => new Date(workout.date) >= monday));
};

/** Days in a row with a workout. Today only counts once it has one. */
export const getStreak = (workouts, now) => {
  const days = new Set(workouts.map((workout) => startOfDay(new Date(workout.date)).getTime()));
  let day = startOfDay(now);
  if (!days.has(day.getTime())) day = addDays(day, -1);
  let streak = 0;
  while (days.has(day.getTime())) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
};
