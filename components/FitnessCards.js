import React from "react";
import { ImageBackground, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import fitness from "../data/fitness";
import { colors, radius, spacing, type } from "../theme";
import { plural, sentenceCase } from "../utils/format";

export const WorkoutCard = ({ workout, height = 150 }) => {
  const navigation = useNavigation();
  const name = sentenceCase(workout.name);
  const detail = plural(workout.exercises.length, "exercise");
  return (
    <Pressable
      onPress={() => navigation.navigate("Workout", { name: workout.name, image: workout.image, exercises: workout.exercises })}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${detail}`}
      style={({ pressed }) => [styles.card, { height }, pressed && styles.pressed]}
    >
      <ImageBackground source={{ uri: workout.image }} style={styles.image} resizeMode="cover">
        <LinearGradient colors={["transparent", "rgba(11,13,16,0.92)"]} locations={[0.15, 1]} style={StyleSheet.absoluteFill} />
        <View style={styles.caption}>
          <Text style={type.title}>{name}</Text>
          <Text style={[type.muted, { color: colors.text }]}>{detail}</Text>
        </View>
      </ImageBackground>
    </Pressable>
  );
};

const FitnessCards = () => (
  <View style={{ gap: spacing.md }}>
    {fitness.map((workout) => <WorkoutCard key={workout.id} workout={workout} />)}
  </View>
);

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, overflow: "hidden", backgroundColor: colors.surfaceRaised },
  pressed: { opacity: 0.8 },
  image: { flex: 1, justifyContent: "flex-end" },
  caption: { padding: spacing.lg },
});

export default FitnessCards;
