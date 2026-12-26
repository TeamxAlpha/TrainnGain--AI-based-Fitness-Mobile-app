import React, { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import api, { getErrorMessage } from "../services/api";
import { Button, Choice, Field, Notice, Screen } from "../components/ui";
import { colors, spacing, type } from "../theme";
import { isBetween, isEmail } from "../utils/validation";

const GENDERS = ["Male", "Female", "Other"].map((value) => ({ value, label: value }));

const Signup = ({ navigation }) => {
  const [form, setForm] = useState({ name: "", email: "", password: "", age: "", weight: "", gender: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const field = (name) => ({
    value: form[name],
    error: errors[name],
    onChangeText: (value) => setForm((current) => ({ ...current, [name]: value })),
  });

  const handleSignup = async () => {
    // The server checks these limits too (backend/src/validation.js)
    const found = {};
    if (!form.name.trim()) found.name = "Enter your name.";
    if (!isEmail(form.email)) found.email = "Enter a valid email address.";
    if (form.password.length < 8) found.password = "Use at least 8 characters.";
    if (!isBetween(form.age, 13, 120)) found.age = "Enter an age of 13 or over.";
    if (!isBetween(form.weight, 20, 500)) found.weight = "Enter a weight from 20 to 500 kg.";
    if (!form.gender) found.gender = "Choose one.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      await api.post("/auth/register", form);
      Alert.alert("Account created", "You can now log in.");
      navigation.replace("Login");
    } catch (error) {
      setErrors({ form: getErrorMessage(error) });
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={type.display} accessibilityRole="header">Create your account</Text>
        <Text style={[type.body, { color: colors.textMuted }]}>Save your own plan and set goals.</Text>
      </View>
      <Field label="Name" {...field("name")} autoComplete="name" textContentType="name" />
      <Field label="Email" {...field("email")} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="username" />
      <Field label="Password" {...field("password")} placeholder="At least 8 characters" secureTextEntry autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" />
      <View style={styles.pair}>
        <View style={styles.flex}><Field label="Age" {...field("age")} keyboardType="number-pad" unit="years" /></View>
        <View style={styles.flex}><Field label="Weight" {...field("weight")} keyboardType="decimal-pad" unit="kg" /></View>
      </View>
      <Choice label="Gender" options={GENDERS} value={form.gender} onChange={(gender) => setForm((current) => ({ ...current, gender }))} error={errors.gender} />
      {errors.form ? <Notice>{errors.form}</Notice> : null}
      <Button title="Create account" onPress={handleSignup} loading={loading} style={{ marginTop: spacing.sm }} />
      <Button title="I already have an account" variant="secondary" onPress={() => navigation.replace("Login")} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { gap: spacing.xs, marginBottom: spacing.sm },
  pair: { flexDirection: "row", gap: spacing.md },
});

export default Signup;
