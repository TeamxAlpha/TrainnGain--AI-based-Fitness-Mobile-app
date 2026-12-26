import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import api, { getErrorMessage } from "../services/api";
import { Button, Card, Notice, Stat } from "./ui";
import useUser from "../hooks/useUser";
import { colors, spacing, type } from "../theme";
import { getMinutes } from "../utils/stats";

/** Shown when a workout ends. Saves it for logged-in users. */
const WorkoutSummary = ({ workout, total, navigation }) => {
  const { user } = useUser();
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");
  const count = workout.exercises.length;
  const didAll = count === total;
  // Kept once known, so an expired login still shows its error here
  const [canSave, setCanSave] = useState(false);

  useEffect(() => {
    if (user && count > 0) setCanSave(true);
  }, [user, count]);

  const save = useCallback(() => {
    setError("");
    api.post("/workouts", workout)
      .then(({ data }) => setSaved(data.data))
      .catch((requestError) => setError(getErrorMessage(requestError)));
  }, [workout]);

  useEffect(() => {
    if (canSave) save();
  }, [canSave, save]);

  const saving = canSave && !saved && !error;
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.main}>
        <MaterialCommunityIcons name={didAll ? "trophy" : "flag-checkered"} size={72} color={colors.accent} />
        <Text style={[type.display, styles.center]} accessibilityRole="header">{didAll ? "Workout complete" : "Workout ended"}</Text>
        <Text style={[type.body, styles.muted, styles.center]}>
          {didAll ? "You finished every exercise. Great work!" : `You finished ${count} of ${total} exercises.`}
        </Text>
        <Card style={styles.stats}>
          <Stat value={count} label="Exercises" />
          <Stat value={getMinutes(workout)} label="Minutes" />
          {saved ? <Stat value={saved.calories} label="Est. kcal" /> : null}
        </Card>
        {saved ? <Text style={type.muted}>Saved to your history</Text> : null}
        {user === null && !canSave && count > 0 ? <Text style={[type.muted, styles.center]}>Log in before your next workout to save your history.</Text> : null}
        {error ? <View style={styles.stretch}><Notice>{`This workout isn't saved. ${error}`}</Notice></View> : null}
      </View>
      <View style={styles.buttons}>
        {error ? <Button title="Try saving again" onPress={save} /> : null}
        <Button title={error ? "Leave without saving" : "Done"} variant={error ? "secondary" : "primary"} loading={saving} onPress={() => navigation.popToTop()} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  center: { textAlign: "center" },
  muted: { color: colors.textMuted },
  stretch: { alignSelf: "stretch" },
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg + 4, paddingBottom: spacing.sm },
  main: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md },
  stats: { flexDirection: "row", alignSelf: "stretch", marginTop: spacing.xl },
  buttons: { gap: spacing.md },
});

export default WorkoutSummary;
