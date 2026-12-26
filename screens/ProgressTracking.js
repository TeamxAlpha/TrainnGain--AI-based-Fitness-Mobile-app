import React from "react";
import { Card, ListRow, Screen, listCard } from "../components/ui";

const ProgressTracking = ({ navigation }) => (
  <Screen title="Progress">
    <Card style={listCard}>
      <ListRow icon="bullseye-arrow" title="Goals" detail="Set targets and keep them in sight" onPress={() => navigation.navigate("GoalAchievement")} />
      <ListRow icon="chart-line" title="Performance" detail="Your workouts, streak and history" onPress={() => navigation.navigate("PerformanceAnalytics")} last />
    </Card>
  </Screen>
);

export default ProgressTracking;
