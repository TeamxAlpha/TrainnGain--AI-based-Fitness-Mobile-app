import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Accordion from "../components/Accordion";
import { Button, Notice, Screen, SectionTitle } from "../components/ui";
import { recoveryAreas } from "../data/recovery";
import { colors, radius, spacing, type } from "../theme";

const Bullets = ({ title, items }) => (
  <View style={{ gap: spacing.xs }}>
    <Text style={type.label}>{title}</Text>
    {items.map((item) => (
      <View key={item} style={styles.bullet}>
        <Text style={styles.muted}>•</Text>
        <Text style={[type.body, styles.muted, styles.flex]}>{item}</Text>
      </View>
    ))}
  </View>
);

const RecoveryZoneScreen = ({ navigation }) => {
  const areas = recoveryAreas.map(({ title, exercises, tips }) => ({
    title,
    content: (
      <>
        <Bullets title="Helpful exercises" items={exercises} />
        <Bullets title="Tips" items={tips} />
        <Button title="Start guided exercises" onPress={() => navigation.navigate("RecoveryExercises", { area: title })} />
      </>
    ),
  }));

  return (
    <Screen>
      <Image source={require("../assets/recoverybg.jpg")} style={styles.image} accessibilityIgnoresInvertColors />
      <SectionTitle>Where does it hurt?</SectionTitle>
      <Accordion items={areas} />
      <Notice tone="info">Stop if an exercise makes the pain worse. See a doctor about pain that is severe or doesn&apos;t go away.</Notice>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  muted: { color: colors.textMuted },
  image: { width: "100%", height: 180, borderRadius: radius.lg, resizeMode: "cover" },
  bullet: { flexDirection: "row", gap: spacing.sm },
});

export default RecoveryZoneScreen;
