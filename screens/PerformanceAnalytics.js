import React, { useCallback, useState } from "react";
import { StyleSheet, Text, useWindowDimensions } from "react-native";
import { LineChart } from "react-native-chart-kit";
import { useFocusEffect } from "@react-navigation/native";
import api, { getErrorMessage } from "../services/api";
import { Button, Card, EmptyState, Loading, LoginPrompt, Screen } from "../components/ui";
import useUser from "../hooks/useUser";
import { colors, spacing, type } from "../theme";

const MAX_LABELS = 5;

const PerformanceAnalytics = ({ navigation }) => {
  const { user, refresh } = useUser();
  const { width } = useWindowDimensions();
  const [entries, setEntries] = useState();
  const [error, setError] = useState("");

  const loggedIn = Boolean(user);
  const load = useCallback(() => {
    if (!loggedIn) return;
    setError("");
    api.get("/analytics/performance")
      .then(({ data }) => setEntries(data.monthlyProgress))
      .catch((requestError) => {
        setError(getErrorMessage(requestError));
        refresh(); // an expired login shows the login prompt
      });
  }, [loggedIn, refresh]);
  useFocusEffect(load);

  if (user === null) return <Screen><LoginPrompt navigation={navigation} message="Your workout history is linked to your account." /></Screen>;
  if (error) return <Screen><EmptyState icon="wifi-alert" title="Couldn't load your workouts" message={error} action={<Button title="Try again" onPress={load} />} /></Screen>;
  if (!entries) return <Screen><Loading /></Screen>;
  if (entries.length === 0) return <Screen><EmptyState icon="chart-line" title="No workout history yet" message="There are no saved workouts from the last month." /></Screen>;

  const labelEvery = Math.ceil(entries.length / MAX_LABELS);
  return (
    <Screen>
      <Card style={styles.chartCard}>
        <Text style={[type.heading, styles.chartTitle]}>Calories burned, last month</Text>
        <LineChart
          data={{
            labels: entries.map((entry, index) => (index % labelEvery === 0 ? entry.date : "")),
            datasets: [{ data: entries.map((entry) => entry.value) }],
          }}
          width={width - 2 * (spacing.lg + 4)}
          height={240}
          fromZero
          withVerticalLines={false}
          chartConfig={{
            backgroundGradientFrom: colors.surface,
            backgroundGradientTo: colors.surface,
            decimalPlaces: 0,
            color: () => colors.accent,
            labelColor: () => colors.textMuted,
            propsForBackgroundLines: { stroke: colors.border, strokeDasharray: "" },
            propsForDots: { r: "4" },
          }}
        />
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  chartCard: { paddingHorizontal: 0, overflow: "hidden" },
  chartTitle: { paddingHorizontal: spacing.lg },
});

export default PerformanceAnalytics;
