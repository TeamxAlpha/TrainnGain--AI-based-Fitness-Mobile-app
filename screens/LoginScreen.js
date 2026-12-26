import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import api, { getErrorMessage } from "../services/api";
import { saveSession } from "../services/session";
import { Button, Field, Notice, Screen } from "../components/ui";
import { colors, spacing, type } from "../theme";
import { isEmail } from "../utils/validation";

const Login = ({ navigation }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const found = {};
    if (!isEmail(email)) found.email = "Enter a valid email address.";
    if (!password) found.password = "Enter your password.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email: email.trim(), password });
      await saveSession(data);
      navigation.popToTop();
    } catch (error) {
      setErrors({ form: getErrorMessage(error) });
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Image source={require("../assets/emblem.png")} style={styles.logo} accessibilityLabel="Train & Gain" />
        <Text style={type.display} accessibilityRole="header">Welcome back</Text>
        <Text style={[type.body, { color: colors.textMuted }]}>Log in to pick up your plan and goals.</Text>
      </View>
      {errors.form ? <Notice>{errors.form}</Notice> : null}
      <Field label="Email" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="username" returnKeyType="next" />
      <Field label="Password" value={password} onChangeText={setPassword} error={errors.password} secureTextEntry autoCapitalize="none" autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={handleLogin} />
      <Button title="Log in" onPress={handleLogin} loading={loading} style={{ marginTop: spacing.sm }} />
      <Button title="Create an account" variant="secondary" onPress={() => navigation.replace("Signup")} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: { gap: spacing.xs, marginBottom: spacing.md },
  logo: { width: 96, height: 89, resizeMode: "contain", marginBottom: spacing.lg },
});

export default Login;
