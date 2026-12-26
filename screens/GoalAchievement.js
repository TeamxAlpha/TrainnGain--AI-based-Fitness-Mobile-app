import React, { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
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

  // Unfinished goals first
  const sortedGoals = goals && [...goals].sort((a, b) => a.isAchieved - b.isAchieved);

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

  const toggleGoal = async ({ _id, isAchieved }) => {
    const mark = (value) => setGoals((current) => current.map((item) => (item._id === _id ? { ...item, isAchieved: value } : item)));
    mark(!isAchieved); // show it straight away, and undo it if saving fails
    setError("");
    try {
      await api.patch(`/goals/${_id}`, { isAchieved: !isAchieved });
    } catch (requestError) {
      mark(isAchieved);
      showError(requestError);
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
          {sortedGoals.map((item, index) => (
            <View key={item._id} style={[styles.row, index > 0 && styles.rowBorder]}>
              <Pressable
                onPress={() => toggleGoal(item)}
                accessibilityRole="checkbox"
                accessibilityLabel={item.goal}
                accessibilityState={{ checked: item.isAchieved }}
                style={styles.goal}
              >
                <MaterialCommunityIcons
                  name={item.isAchieved ? "check-circle" : "checkbox-blank-circle-outline"}
                  size={26}
                  color={item.isAchieved ? colors.success : colors.textMuted}
                />
                <View style={styles.flex}>
                  <Text style={[type.label, { fontSize: 16 }]}>{item.goal}</Text>
                  <Text style={type.muted}>{item.isAchieved ? "Achieved" : "Tap when you reach it"}</Text>
                </View>
              </Pressable>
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
  row: { flexDirection: "row", alignItems: "center", paddingRight: spacing.xs },
  goal: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.lg, paddingLeft: spacing.lg, paddingVertical: spacing.md },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});

export default GoalAchievement;
