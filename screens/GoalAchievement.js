import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import api, { getErrorMessage } from "../services/api";
import { Button, Card, EmptyState, Field, IconButton, Loading, LoginPrompt, Notice, Screen, listCard } from "../components/ui";
import useUser from "../hooks/useUser";
import { colors, spacing, type } from "../theme";

const GoalAchievement = ({ navigation }) => {
  const { user, refresh } = useUser();
  const [goal, setGoal] = useState("");
  const [goals, setGoals] = useState();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const showError = useCallback((requestError) => {
    setError(getErrorMessage(requestError));
    refresh(); // an expired login shows the login prompt
  }, [refresh]);

  const loggedIn = Boolean(user);
  const loadGoals = useCallback(() => {
    if (!loggedIn) return;
    setError("");
    api.get("/goals").then(({ data }) => setGoals(data.goals)).catch(showError);
  }, [loggedIn, showError]);
  useFocusEffect(loadGoals);

  const addGoal = async () => {
    setSaving(true);
    setError("");
    try {
      const { data } = await api.post("/goals", { goal });
      setGoals((current) => [...current, data.data]);
      setGoal("");
    } catch (requestError) {
      showError(requestError);
    } finally {
      setSaving(false);
    }
  };

  const deleteGoal = async (goalId) => {
    try {
      await api.delete(`/goals/${goalId}`);
      setGoals((current) => current.filter((item) => item._id !== goalId));
    } catch (requestError) {
      showError(requestError);
    }
  };

  if (user === null) return <Screen><LoginPrompt navigation={navigation} message="Your goals are saved to your account." /></Screen>;
  if (!goals) {
    return (
      <Screen>
        {error ? (
          <EmptyState icon="wifi-alert" title="Couldn't load your goals" message={error} action={<Button title="Try again" onPress={loadGoals} />} />
        ) : (
          <Loading />
        )}
      </Screen>
    );
  }

  return (
    <Screen>
      <Field label="New goal" value={goal} onChangeText={setGoal} placeholder="Run 5 km without stopping" maxLength={200} returnKeyType="done" />
      <Button title="Add goal" icon="plus" onPress={addGoal} loading={saving} disabled={!goal.trim()} />
      {error ? <Notice>{error}</Notice> : null}

      {goals.length === 0 ? (
        <EmptyState icon="bullseye-arrow" title="No goals yet" message="A clear target makes it easier to keep going. Add your first one above." />
      ) : (
        <Card style={[listCard, { marginTop: spacing.sm }]}>
          {goals.map((item, index) => (
            <View key={item._id} style={[styles.row, index > 0 && styles.rowBorder]}>
              <MaterialCommunityIcons name={item.isAchieved ? "trophy" : "bullseye-arrow"} size={24} color={item.isAchieved ? colors.success : colors.accent} />
              <View style={styles.flex}>
                <Text style={[type.label, { fontSize: 16 }]}>{item.goal}</Text>
                <Text style={type.muted}>{item.isAchieved ? "Achieved" : "In progress"}</Text>
              </View>
              <IconButton icon="trash-can-outline" label={`Delete goal: ${item.goal}`} onPress={() => deleteGoal(item._id)} />
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.lg, paddingLeft: spacing.lg, paddingRight: spacing.xs, paddingVertical: spacing.md },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});

export default GoalAchievement;
