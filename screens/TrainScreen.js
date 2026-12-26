import React from "react";
import FitnessCards from "../components/FitnessCards";
import { Card, ListRow, Screen, SectionTitle, listCard } from "../components/ui";

const TrainScreen = ({ navigation }) => (
  <Screen title="Train">
    <Card style={listCard}>
      <ListRow icon="clipboard-list-outline" title="My plan" detail="Start the workout you built" onPress={() => navigation.navigate("StartWorkout")} />
      <ListRow icon="plus-circle-outline" title="Add exercises" detail="Choose what goes in your plan" onPress={() => navigation.navigate("CustomWorkout")} last />
    </Card>
    <SectionTitle>Workouts</SectionTitle>
    <FitnessCards />
  </Screen>
);

export default TrainScreen;
