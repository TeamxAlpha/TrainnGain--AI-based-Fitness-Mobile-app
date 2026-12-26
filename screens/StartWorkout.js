import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api, { getErrorMessage } from "../services/api";
import { Button, Card, EmptyState, ExerciseImage, IconButton, Loading, LoginPrompt, Notice, Screen, listCard } from "../components/ui";
import useUser from "../hooks/useUser";
import { colors, radius, spacing, type } from "../theme";
import { sentenceCase } from "../utils/format";

const StartWorkout = ({ navigation }) => {
  const { user, refresh } = useUser();
  const [plan, setPlan] = useState();
  const [error, setError] = useState("");

  const showError = useCallback((requestError) => {
    setError(getErrorMessage(requestError));
    refresh(); // an expired login shows the login prompt
  }, [refresh]);

  const loggedIn = Boolean(user);
  const loadPlan = useCallback(() => {
    if (!loggedIn) return;
    setError("");
    api.get("/custom-plans")
      .then(({ data }) => setPlan(data.data.map(({ exercise }) => ({ ...exercise, id: String(exercise.id) }))))
      .catch(showError);
  }, [loggedIn, showError]);
  useFocusEffect(loadPlan);

  const deleteExercise = async (exerciseId) => {
    try {
      await api.delete(`/custom-plans/${exerciseId}`);
      setPlan((current) => current.filter((exercise) => exercise.id !== exerciseId));
    } catch (requestError) {
      showError(requestError);
    }
  };

  const addExercises = () => navigation.navigate("CustomWorkout");

  if (user === null) return <Screen><LoginPrompt navigation={navigation} message="Your plan is saved to your account." /></Screen>;
  if (!plan) {
    return (
      <Screen>
        {error ? (
          <EmptyState icon="wifi-alert" title="Couldn't load your plan" message={error} action={<Button title="Try again" onPress={loadPlan} />} />
        ) : (
          <Loading />
        )}
      </Screen>
    );
  }
  if (plan.length === 0) {
    return (
      <Screen>
        <EmptyState icon="clipboard-list-outline" title="Your plan is empty" message="Add the exercises you want, then start them here as one workout." action={<Button title="Add exercises" icon="plus" onPress={addExercises} />} />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <View style={styles.buttons}>
          <Button title="Add" icon="plus" variant="secondary" onPress={addExercises} />
          <Button title="Start workout" icon="play" style={styles.flex} onPress={() => navigation.navigate("Workout", { exercises: plan })} />
        </View>
      }
    >
      {error ? <Notice>{error}</Notice> : null}
      <Card style={listCard}>
        {plan.map((exercise, index) => {
          const name = sentenceCase(exercise.name);
          return (
            <View key={exercise.id} style={[styles.row, index > 0 && styles.rowBorder]}>
              <ExerciseImage uri={exercise.image} style={styles.thumbnail} />
              <View style={styles.flex}>
                <Text style={[type.label, { fontSize: 16 }]}>{name}</Text>
                <Text style={type.muted}>× {exercise.sets}</Text>
              </View>
              <IconButton icon="trash-can-outline" label={`Remove ${name}`} onPress={() => deleteExercise(exercise.id)} />
            </View>
          );
        })}
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  buttons: { flexDirection: "row", gap: spacing.md },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.md },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  thumbnail: { width: 64, height: 64, borderRadius: radius.sm },
});

export default StartWorkout;
