import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, ExerciseImage } from "../components/ui";
import { colors, radius, spacing, type } from "../theme";
import { sentenceCase } from "../utils/format";

const REST_SECONDS = 30;
const EXTRA_SECONDS = 15;
const SIZE = 240;
const STROKE = 10;
const RING_RADIUS = (SIZE - STROKE) / 2;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

const RestScreen = ({ navigation, route }) => {
  const next = route.params?.next;
  // Counting down to a fixed time keeps the timer right if the phone was locked.
  const [endsAt, setEndsAt] = useState(() => Date.now() + REST_SECONDS * 1000);
  const [total, setTotal] = useState(REST_SECONDS);
  const [now, setNow] = useState(() => Date.now());
  const secondsLeft = Math.min(total, Math.max(0, Math.ceil((endsAt - now) / 1000)));
  const isOver = secondsLeft === 0;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isOver) navigation.goBack();
  }, [isOver, navigation]);

  const addTime = () => {
    setEndsAt((time) => time + EXTRA_SECONDS * 1000);
    setTotal((seconds) => seconds + EXTRA_SECONDS);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.main}>
        <Text style={type.display} accessibilityRole="header">Rest</Text>
        <View style={styles.ring} accessible accessibilityRole="timer" accessibilityLabel={`${secondsLeft} seconds left`}>
          <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
            <Circle cx={SIZE / 2} cy={SIZE / 2} r={RING_RADIUS} stroke={colors.surfaceRaised} strokeWidth={STROKE} fill="none" />
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RING_RADIUS}
              stroke={colors.accent}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={RING_LENGTH}
              strokeDashoffset={RING_LENGTH * (1 - secondsLeft / total)}
              fill="none"
              transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
            />
          </Svg>
          <Text style={styles.time}>{secondsLeft}</Text>
        </View>
      </View>

      {next ? (
        <Card style={styles.next}>
          <ExerciseImage uri={next.image} style={styles.thumbnail} />
          <View style={styles.flex}>
            <Text style={type.muted}>Next</Text>
            <Text style={type.heading}>{sentenceCase(next.name)} × {next.sets}</Text>
          </View>
        </Card>
      ) : null}
      <View style={styles.buttons}>
        <Button title={`Add ${EXTRA_SECONDS} sec`} variant="secondary" style={styles.flex} onPress={addTime} />
        <Button title="Skip rest" style={styles.flex} onPress={() => navigation.goBack()} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg + 4, paddingBottom: spacing.sm },
  main: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.xl },
  ring: { width: SIZE, height: SIZE, alignItems: "center", justifyContent: "center" },
  time: { ...type.display, fontSize: 88, lineHeight: 96, fontVariant: ["tabular-nums"] },
  next: { flexDirection: "row", alignItems: "center" },
  thumbnail: { width: 64, height: 64, borderRadius: radius.md },
  buttons: { flexDirection: "row", gap: spacing.md, marginTop: spacing.lg },
});

export default RestScreen;
