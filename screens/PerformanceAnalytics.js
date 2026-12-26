import React from "react";
import { StyleSheet, Text, View } from "react-native";
import ActivityChart from "../components/ActivityChart";
import { Button, Card, EmptyState, Loading, LoginPrompt, Notice, Screen, SectionTitle, Stat, listCard } from "../components/ui";
import useWorkouts from "../hooks/useWorkouts";
import { colors, spacing, type } from "../theme";
import { plural, sentenceCase } from "../utils/format";
import { getDailyTotals, getMinutes, getStreak, getWeekSummary } from "../utils/stats";

const RECENT_COUNT = 20;

const PerformanceAnalytics = ({ navigation }) => {
  const { user, workouts, error, reload } = useWorkouts();

  if (user === null) return <Screen><LoginPrompt navigation={navigation} message="Your workout history is saved to your account." /></Screen>;
  if (!workouts) {
    return (
      <Screen>
        {error ? <EmptyState icon="wifi-alert" title="Couldn't load your workouts" message={error} action={<Button title="Try again" onPress={reload} />} /> : <Loading />}
      </Screen>
    );
  }
  if (workouts.length === 0) {
    return (
      <Screen>
        <EmptyState
          icon="chart-bar"
          title="No workouts yet"
          message="Finish a workout and it will show up here."
          action={<Button title="Choose a workout" onPress={() => navigation.popTo("Main", { screen: "Train" })} />}
        />
      </Screen>
    );
  }

  const now = new Date();
  const week = getWeekSummary(workouts, now);
  return (
    <Screen>
      {error ? <Notice>{error}</Notice> : null}
      <Card style={styles.stats}>
        <Stat value={week.workouts} label="This week" />
        <Stat value={getStreak(workouts, now)} label="Day streak" />
        <Stat value={workouts.length} label="Past year" />
      </Card>

      <SectionTitle>Active minutes, last 7 days</SectionTitle>
      <Card><ActivityChart days={getDailyTotals(workouts, now)} /></Card>

      <SectionTitle>Recent workouts</SectionTitle>
      <Card style={listCard}>
        {workouts.slice(0, RECENT_COUNT).map((workout, index) => (
          <View key={workout.id} style={[styles.row, index > 0 && styles.rowBorder]}>
            <View style={styles.flex}>
              <Text style={[type.label, { fontSize: 16 }]}>{sentenceCase(workout.name)}</Text>
              <Text style={type.muted}>
                {new Date(workout.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, {plural(workout.exercises.length, "exercise")}
              </Text>
            </View>
            <View style={styles.amount}>
              <Text style={type.label}>{getMinutes(workout)} min</Text>
              <Text style={type.muted}>{workout.calories} kcal</Text>
            </View>
          </View>
        ))}
      </Card>
      <Text style={type.muted}>Calories are estimated from your weight and workout time.</Text>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stats: { flexDirection: "row" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  amount: { alignItems: "flex-end" },
});

export default PerformanceAnalytics;
