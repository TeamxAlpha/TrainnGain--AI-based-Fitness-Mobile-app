import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api, { getErrorMessage } from "../services/api";
import { Button, Card, ExerciseImage, IconButton, Loading, LoginPrompt, Notice, Screen, SectionTitle, listCard } from "../components/ui";
import fitness from "../data/fitness";
import useUser from "../hooks/useUser";
import { colors, radius, spacing, type } from "../theme";
import { plural, sentenceCase } from "../utils/format";

const CustomWorkouts = ({ navigation }) => {
  const { user, refresh } = useUser();
  const [addedIds, setAddedIds] = useState([]);
  const [savingId, setSavingId] = useState();
  const [error, setError] = useState("");

  const showError = useCallback((requestError) => {
    setError(getErrorMessage(requestError));
    refresh(); // an expired login shows the login prompt
  }, [refresh]);

  const loggedIn = Boolean(user);
  useFocusEffect(
    useCallback(() => {
      if (!loggedIn) return;
      api.get("/custom-plans")
        .then(({ data }) => setAddedIds(data.data.map((item) => String(item.exercise.id))))
        .catch(showError);
    }, [loggedIn, showError])
  );

  const toggle = async (exercise) => {
    const isAdded = addedIds.includes(exercise.id);
    setSavingId(exercise.id);
    setError("");
    try {
      if (isAdded) {
        await api.delete(`/custom-plans/${exercise.id}`);
        setAddedIds((ids) => ids.filter((id) => id !== exercise.id));
      } else {
        const { id, name, image, sets } = exercise;
        await api.post("/custom-plans", { exercise: { id, name, image, sets } });
        setAddedIds((ids) => [...ids, id]);
      }
    } catch (requestError) {
      showError(requestError);
    } finally {
      setSavingId(undefined);
    }
  };

  if (user === undefined) return <Screen><Loading /></Screen>;
  if (!user) return <Screen><LoginPrompt navigation={navigation} message="Your plan is saved to your account." /></Screen>;

  return (
    <Screen
      footer={
        <>
          {error ? <Notice>{error}</Notice> : null}
          <Button title={addedIds.length ? `View my plan (${addedIds.length})` : "View my plan"} onPress={() => navigation.popTo("StartWorkout")} />
        </>
      }
    >
      {fitness.map((workout) => (
        <View key={workout.id} style={styles.group}>
          <SectionTitle>{sentenceCase(workout.name)}</SectionTitle>
          <Card style={listCard}>
            {workout.exercises.map((exercise, index) => {
              const isAdded = addedIds.includes(exercise.id);
              const name = sentenceCase(exercise.name);
              return (
                <View key={exercise.id} style={[styles.row, index > 0 && styles.rowBorder]}>
                  <ExerciseImage uri={exercise.image} style={styles.thumbnail} iconSize={24} />
                  <View style={styles.flex}>
                    <Text style={type.label}>{name}</Text>
                    <Text style={type.muted}>× {exercise.sets}</Text>
                  </View>
                  <IconButton
                    icon={isAdded ? "check-circle" : "plus-circle-outline"}
                    color={isAdded ? colors.success : colors.accent}
                    label={isAdded ? `Remove ${name} from my plan` : `Add ${name} to my plan`}
                    disabled={savingId !== undefined}
                    onPress={() => toggle(exercise)}
                  />
                </View>
              );
            })}
          </Card>
        </View>
      ))}
      <Text style={type.muted}>{plural(addedIds.length, "exercise")} in your plan</Text>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  group: { gap: spacing.md },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.md },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  thumbnail: { width: 56, height: 56, borderRadius: radius.sm },
});

export default CustomWorkouts;
