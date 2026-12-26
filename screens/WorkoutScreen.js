import React, { useContext } from "react";
import { ImageBackground, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FitnessItems } from "../Context";
import { Button, ExerciseImage } from "../components/ui";
import { colors, radius, spacing, type } from "../theme";
import { plural, sentenceCase } from "../utils/format";

const WorkoutScreen = ({ navigation, route }) => {
  const { name = "My plan", image, exercises } = route.params;
  const { completed, setCompleted } = useContext(FitnessItems);
  const insets = useSafeAreaInsets();

  const start = () => {
    setCompleted([]);
    navigation.navigate("Fit", { exercises });
  };

  return (
    <View style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <ImageBackground source={image ? { uri: image } : require("../assets/StartWorkoutbg.jpg")} style={styles.hero}>
          <LinearGradient colors={["rgba(11,13,16,0.55)", "rgba(11,13,16,0.1)", colors.background]} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
          <Text style={type.display} accessibilityRole="header">{sentenceCase(name)}</Text>
          <Text style={[type.body, styles.muted]}>{plural(exercises.length, "exercise")}</Text>
        </ImageBackground>

        {exercises.map((item, index) => (
          <View key={`${item.id}-${index}`} style={styles.row}>
            <ExerciseImage uri={item.image} style={styles.thumbnail} />
            <View style={styles.flex}>
              <Text style={[type.label, { fontSize: 16 }]}>{sentenceCase(item.name)}</Text>
              <Text style={type.muted}>× {item.sets}</Text>
            </View>
            {completed.includes(item.name) ? (
              <MaterialCommunityIcons name="check-circle" size={24} color={colors.success} accessibilityLabel="Completed" />
            ) : null}
          </View>
        ))}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
        <Button title="Start workout" icon="play" onPress={start} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  muted: { color: colors.textMuted },
  hero: { height: 320, justifyContent: "flex-end", paddingHorizontal: spacing.lg + 4, paddingBottom: spacing.lg },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.lg, paddingHorizontal: spacing.lg + 4, paddingVertical: spacing.sm },
  thumbnail: { width: 72, height: 72, borderRadius: radius.md },
  footer: { paddingHorizontal: spacing.lg + 4, paddingTop: spacing.md },
});

export default WorkoutScreen;
