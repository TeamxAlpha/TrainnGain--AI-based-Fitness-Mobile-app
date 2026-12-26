import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button, Screen } from "../components/ui";
import { recoveryExercises } from "../data/recovery";
import { colors, spacing, type } from "../theme";

const RecoveryExercises = ({ navigation, route }) => {
  const { area } = route.params;
  const exercises = recoveryExercises.filter((exercise) => exercise.area === area);
  const [index, setIndex] = useState(0);
  const { title, description } = exercises[index];
  const isLast = index === exercises.length - 1;

  return (
    <Screen
      footer={
        <View style={styles.buttons}>
          <Button title="Previous" variant="secondary" style={styles.flex} disabled={index === 0} onPress={() => setIndex(index - 1)} />
          <Button title={isLast ? "Finish" : "Next"} style={styles.flex} onPress={() => (isLast ? navigation.goBack() : setIndex(index + 1))} />
        </View>
      }
    >
      <Text style={type.muted}>{area}, exercise {index + 1} of {exercises.length}</Text>
      <Text style={type.display} accessibilityRole="header">{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  buttons: { flexDirection: "row", gap: spacing.md },
  description: { fontSize: 20, lineHeight: 31, color: colors.text },
});

export default RecoveryExercises;
