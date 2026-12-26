import React, { useContext, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { FitnessItems } from "../Context";
import { Button, Card, ExerciseImage, IconButton, Stat } from "../components/ui";
import { colors, radius, spacing, type } from "../theme";
import { sentenceCase } from "../utils/format";

// Rough estimates per exercise
const MINUTES_PER_EXERCISE = 2.5;
const CALORIES_PER_EXERCISE = 6.3;

const FitScreen = ({ navigation, route }) => {
  const { exercises } = route.params;
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const { completed, setCompleted, setCalories, setMinutes, setWorkout } = useContext(FitnessItems);
  const current = exercises[index];
  const isLast = index + 1 >= exercises.length;

  const complete = () => {
    setCompleted((names) => [...names, current.name]);
    setWorkout((count) => count + 1);
    setMinutes((total) => total + MINUTES_PER_EXERCISE);
    setCalories((total) => total + CALORIES_PER_EXERCISE);
    if (isLast) {
      setFinished(true);
    } else {
      setIndex(index + 1);
      navigation.navigate("Rest", { next: exercises[index + 1] });
    }
  };

  const skip = () => (isLast ? setFinished(true) : setIndex(index + 1));

  const quit = () =>
    Alert.alert("End workout?", "You can start it again at any time.", [
      { text: "Keep going", style: "cancel" },
      { text: "End workout", style: "destructive", onPress: () => navigation.goBack() },
    ]);

  if (finished) {
    const count = completed.length;
    const didAll = count >= exercises.length;
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.finished}>
          <MaterialCommunityIcons name={didAll ? "trophy" : "flag-checkered"} size={72} color={colors.accent} />
          <Text style={[type.display, styles.center]} accessibilityRole="header">{didAll ? "Workout complete" : "Workout ended"}</Text>
          <Text style={[type.body, styles.muted, styles.center]}>
            {didAll ? "You finished every exercise. Great work!" : `You finished ${count} of ${exercises.length} exercises.`}
          </Text>
          <Card style={styles.stats}>
            <Stat value={count} label="Exercises" />
            <Stat value={Math.round(count * MINUTES_PER_EXERCISE)} label="Est. minutes" />
            <Stat value={Math.round(count * CALORIES_PER_EXERCISE)} label="Est. kcal" />
          </Card>
        </View>
        <Button title="Done" onPress={() => navigation.popToTop()} style={styles.mainButton} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <IconButton icon="close" label="End workout" onPress={quit} color={colors.text} />
        <Text style={type.label}>{index + 1} of {exercises.length}</Text>
        <View style={styles.topBarSpace} />
      </View>
      <View style={styles.progress} accessible={false}>
        {exercises.map((exercise, i) => (
          <View key={`${exercise.id}-${i}`} style={[styles.progressPart, i <= index && styles.progressDone]} />
        ))}
      </View>

      <ExerciseImage uri={current.image} style={styles.image} iconSize={88} />

      <View style={styles.details}>
        <Text style={[type.title, styles.center]} accessibilityRole="header">{sentenceCase(current.name)}</Text>
        <Text style={styles.count}>× {current.sets}</Text>
      </View>

      <Button title={isLast ? "Finish workout" : "Done"} icon="check" onPress={complete} style={styles.mainButton} />
      <View style={styles.secondary}>
        <Button title="Previous" variant="secondary" style={styles.flex} disabled={index === 0} onPress={() => setIndex(index - 1)} />
        <Button title="Skip" variant="secondary" style={styles.flex} onPress={skip} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  muted: { color: colors.textMuted },
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg + 4, paddingBottom: spacing.sm },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginHorizontal: -spacing.md },
  topBarSpace: { width: 48 },
  progress: { flexDirection: "row", gap: spacing.xs, marginBottom: spacing.lg },
  progressPart: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.surfaceRaised },
  progressDone: { backgroundColor: colors.accent },
  image: { flex: 1, width: "100%", borderRadius: radius.lg },
  details: { alignItems: "center", paddingVertical: spacing.lg },
  count: { ...type.display, fontSize: 64, lineHeight: 70, color: colors.accent },
  mainButton: { minHeight: 60 },
  secondary: { flexDirection: "row", gap: spacing.md, marginTop: spacing.md },
  finished: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md },
  stats: { flexDirection: "row", alignSelf: "stretch", marginTop: spacing.xl },
});

export default FitScreen;
