import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, spacing, type } from "../theme";
import { plural } from "../utils/format";

const PLOT_HEIGHT = 140;
const MIN_BAR = 6;

/** Active minutes per day. Tap a day to see its details. days: from getDailyTotals */
const ActivityChart = ({ days }) => {
  const [selected, setSelected] = useState(days.length - 1);
  const max = Math.max(...days.map((day) => day.minutes), 1);
  const current = days[selected];
  const fullDate = (date) => date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <View style={styles.chart}>
      <View>
        <Text style={type.muted}>{selected === days.length - 1 ? "Today" : fullDate(current.date)}</Text>
        <Text style={type.title}>{current.minutes} min</Text>
        <Text style={type.muted}>
          {current.workouts ? `${plural(current.workouts, "workout")}, about ${current.calories} kcal` : "No workouts"}
        </Text>
      </View>
      <View style={styles.days}>
        {days.map((day, index) => {
          const isSelected = index === selected;
          return (
            <Pressable
              key={day.date.getTime()}
              onPress={() => setSelected(index)}
              accessibilityRole="button"
              accessibilityLabel={`${fullDate(day.date)}, ${plural(day.minutes, "minute")}`}
              accessibilityState={{ selected: isSelected }}
              style={styles.day}
            >
              <View style={styles.plot}>
                {day.workouts ? (
                  <View style={[styles.bar, { height: Math.max(MIN_BAR, (day.minutes / max) * PLOT_HEIGHT) }, !isSelected && styles.barUnselected]} />
                ) : null}
              </View>
              <Text style={[type.muted, isSelected && styles.selectedLabel]}>{day.date.toLocaleDateString("en-GB", { weekday: "short" })}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  chart: { gap: spacing.lg },
  days: { flexDirection: "row" },
  day: { flex: 1, alignItems: "center", gap: spacing.sm },
  plot: { height: PLOT_HEIGHT, alignSelf: "stretch", alignItems: "center", justifyContent: "flex-end", borderBottomWidth: 1, borderBottomColor: colors.border },
  bar: { width: 20, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: colors.accent },
  barUnselected: { opacity: 0.55 },
  selectedLabel: { color: colors.text, fontWeight: "600" },
});

export default ActivityChart;
