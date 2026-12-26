import React, { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import WorkoutSummary from "../components/WorkoutSummary";
import { Button, ExerciseImage, IconButton } from "../components/ui";
import { colors, radius, spacing, type } from "../theme";
import { sentenceCase } from "../utils/format";

const MAX_SECONDS = 5 * 60 * 60; // the longest workout the server accepts

const FitScreen = ({ navigation, route }) => {
  const { name, exercises } = route.params;
  const [startedAt] = useState(() => Date.now());
  const [index, setIndex] = useState(0);
  const [doneIndexes, setDoneIndexes] = useState([]);
  const [summary, setSummary] = useState(null);
  const current = exercises[index];
  const isLast = index + 1 >= exercises.length;

  const finish = (indexes) =>
    setSummary({
      clientId: `${startedAt}-${Math.random().toString(36).slice(2, 10)}`,
      name,
      exercises: exercises.filter((_, i) => indexes.includes(i)).map((exercise) => exercise.name),
      durationSeconds: Math.min(MAX_SECONDS, Math.max(1, Math.round((Date.now() - startedAt) / 1000))),
    });

  const complete = () => {
    // Going back and pressing Done again must not count an exercise twice
    const indexes = doneIndexes.includes(index) ? doneIndexes : [...doneIndexes, index];
    setDoneIndexes(indexes);
    if (isLast) {
      finish(indexes);
    } else {
      setIndex(index + 1);
      navigation.navigate("Rest", { next: exercises[index + 1] });
    }
  };

  const skip = () => (isLast ? finish(doneIndexes) : setIndex(index + 1));

  const quit = () =>
    Alert.alert("End workout?", doneIndexes.length ? "The exercises you finished will be saved." : "You can start it again at any time.", [
      { text: "Keep going", style: "cancel" },
      { text: "End workout", style: "destructive", onPress: () => (doneIndexes.length ? finish(doneIndexes) : navigation.goBack()) },
    ]);

  if (summary) return <WorkoutSummary workout={summary} total={exercises.length} navigation={navigation} />;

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
});

export default FitScreen;
