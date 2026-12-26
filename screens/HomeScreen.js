import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { WorkoutCard } from "../components/FitnessCards";
import { Button, Card, ListRow, Screen, SectionTitle, Stat, listCard } from "../components/ui";
import fitness from "../data/fitness";
import tips from "../data/tips";
import useWorkouts from "../hooks/useWorkouts";
import { colors, spacing, type } from "../theme";
import { getStreak, getWeekSummary } from "../utils/stats";

const getGreeting = (hour) => {
  if (hour < 12) return "Good morning";
  return hour < 18 ? "Good afternoon" : "Good evening";
};

const HomeScreen = ({ navigation }) => {
  const { user, workouts } = useWorkouts();

  const now = new Date();
  const greeting = getGreeting(now.getHours());
  const week = workouts && getWeekSummary(workouts, now);
  const firstName = user?.name.trim().split(/\s+/)[0];

  return (
    <Screen
      title={firstName ? `${greeting}, ${firstName}` : greeting}
      subtitle="Ready to train?"
    >
      <WorkoutCard workout={fitness[0]} height={220} />

      {user === null ? (
        <Card style={styles.welcome}>
          <Image source={require("../assets/emblem.png")} style={styles.emblem} accessibilityIgnoresInvertColors />
          <View style={styles.flex}>
            <Text style={type.heading}>Make it yours</Text>
            <Text style={type.muted}>Create a free account to build your own plan and track your workouts.</Text>
          </View>
          <View style={styles.welcomeButtons}>
            <Button title="Log in" variant="secondary" style={styles.flex} onPress={() => navigation.navigate("Login")} />
            <Button title="Sign up" style={styles.flex} onPress={() => navigation.navigate("Signup")} />
          </View>
        </Card>
      ) : null}

      {user ? (
        <>
          <SectionTitle>This week</SectionTitle>
          <Card style={styles.stats}>
            <Stat value={week ? week.workouts : "–"} label="Workouts" />
            <Stat value={week ? week.minutes : "–"} label="Minutes" />
            <Stat value={week ? getStreak(workouts, now) : "–"} label="Day streak" />
          </Card>
        </>
      ) : null}

      <SectionTitle>Tools</SectionTitle>
      <Card style={listCard}>
        <ListRow icon="robot-happy-outline" title="Coach" detail="Ask a training or diet question" onPress={() => navigation.navigate("ChatBot")} />
        <ListRow icon="heart-pulse" title="Recovery" detail="Stretches for sore or painful areas" onPress={() => navigation.navigate("RecoveryZone")} />
        <ListRow icon="camera-outline" title="Form check" detail="Watch your bicep curl on camera" onPress={() => navigation.navigate("BiceupCheck")} last />
      </Card>

      <SectionTitle>Tip of the day</SectionTitle>
      <Text style={[type.body, { color: colors.textMuted }]}>{tips[now.getDate() % tips.length]}</Text>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stats: { flexDirection: "row" },
  welcome: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.lg },
  emblem: { width: 60, height: 56, resizeMode: "contain" },
  welcomeButtons: { flexDirection: "row", gap: spacing.md, width: "100%" },
});

export default HomeScreen;
