import React, { useRef, useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";
import { Button, Card, Choice, Field, Screen } from "../components/ui";
import { colors, spacing, type } from "../theme";
import { getCalorieTarget } from "../utils/calories";
import { isBetween } from "../utils/validation";

const SEXES = [{ value: "male", label: "Male" }, { value: "female", label: "Female" }];
const ACTIVITY = [{ value: "low", label: "Low" }, { value: "moderate", label: "Moderate" }, { value: "high", label: "High" }];
const GOALS = [{ value: "lose", label: "Lose" }, { value: "maintain", label: "Maintain" }, { value: "gain", label: "Gain" }];

const ResultRow = ({ label, value }) => (
  <View style={styles.resultRow}>
    <Text style={type.muted}>{label}</Text>
    <Text style={type.label}>{value.toLocaleString()} kcal</Text>
  </View>
);

const CaloriePlanner = () => {
  const [form, setForm] = useState({ age: "", weight: "", height: "", sex: "", activity: "moderate", goal: "maintain" });
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const scrollRef = useRef(null);

  const set = (name) => (value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setResult(null); // the old result no longer matches the form
  };

  const calculate = () => {
    const found = {};
    if (!form.sex) found.sex = "Choose one. The formula differs for each.";
    if (!isBetween(form.age, 18, 120)) found.age = "Enter an age of 18 or over.";
    if (!isBetween(form.weight, 20, 500)) found.weight = "Enter 20 to 500 kg.";
    if (!isBetween(form.height, 100, 250)) found.height = "Enter a height from 100 to 250 cm.";
    setErrors(found);
    setResult(Object.keys(found).length ? null : getCalorieTarget(form));
    Keyboard.dismiss();
    scrollRef.current?.scrollTo({ y: 0 }); // the result is at the top
  };

  return (
    <Screen scrollRef={scrollRef} footer={<Button title="Calculate" onPress={calculate} />}>
      {result ? (
        <Card>
          <Text style={type.muted}>Daily calorie target</Text>
          <Text style={styles.target}>{result.target.toLocaleString()} <Text style={type.title}>kcal</Text></Text>
          <ResultRow label="Used at rest" value={result.resting} />
          <ResultRow label="Used with your activity" value={result.maintenance} />
          <Text style={type.muted}>This is an estimate, not medical advice.</Text>
        </Card>
      ) : null}
      <Choice label="Sex" options={SEXES} value={form.sex} onChange={set("sex")} error={errors.sex} />
      <View style={styles.pair}>
        <View style={styles.flex}><Field label="Age" value={form.age} onChangeText={set("age")} error={errors.age} keyboardType="number-pad" unit="years" /></View>
        <View style={styles.flex}><Field label="Weight" value={form.weight} onChangeText={set("weight")} error={errors.weight} keyboardType="decimal-pad" unit="kg" /></View>
      </View>
      <Field label="Height" value={form.height} onChangeText={set("height")} error={errors.height} keyboardType="decimal-pad" unit="cm" />
      <Choice label="Activity level" options={ACTIVITY} value={form.activity} onChange={set("activity")} />
      <Choice label="Weight goal" options={GOALS} value={form.goal} onChange={set("goal")} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pair: { flexDirection: "row", gap: spacing.md },
  target: { ...type.display, fontSize: 56, lineHeight: 62, color: colors.accent },
  resultRow: { flexDirection: "row", justifyContent: "space-between" },
});

export default CaloriePlanner;
