import React from "react";
import { Text } from "react-native";
import Accordion from "../components/Accordion";
import { Card, ListRow, Screen, SectionTitle, listCard } from "../components/ui";
import topics from "../data/nutrition";
import { colors, type } from "../theme";

const guides = topics.map(({ title, icon, text }) => ({
  title,
  icon,
  content: <Text style={[type.body, { color: colors.textMuted }]}>{text}</Text>,
}));

const NutritionScreen = ({ navigation }) => (
  <Screen title="Nutrition">
    <Card style={listCard}>
      <ListRow icon="calculator-variant-outline" title="Calorie planner" detail="Work out your daily calorie target" onPress={() => navigation.navigate("Calorieplanner")} last />
    </Card>
    <SectionTitle>Guides</SectionTitle>
    <Accordion items={guides} />
  </Screen>
);

export default NutritionScreen;
