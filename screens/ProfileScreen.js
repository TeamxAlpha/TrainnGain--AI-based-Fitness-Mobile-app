import React, { useCallback, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api, { getErrorMessage } from "../services/api";
import { clearSession } from "../services/session";
import { Button, Card, EmptyState, Loading, LoginPrompt, Screen } from "../components/ui";
import useUser from "../hooks/useUser";
import { colors, spacing, type } from "../theme";

const Detail = ({ label, value, first }) => (
  <View style={[styles.detail, !first && styles.detailBorder]}>
    <Text style={[type.body, { color: colors.textMuted }]}>{label}</Text>
    <Text style={[type.label, { fontSize: 16 }]}>{value}</Text>
  </View>
);

const ProfileScreen = ({ navigation }) => {
  const { user, refresh } = useUser();
  const [profile, setProfile] = useState();
  const [error, setError] = useState("");

  const loggedIn = Boolean(user);
  const load = useCallback(() => {
    if (!loggedIn) {
      setProfile(undefined);
      return;
    }
    setError("");
    api.get("/me").then(({ data }) => setProfile(data.data)).catch((requestError) => {
      setError(getErrorMessage(requestError));
      refresh(); // an expired login shows the login prompt
    });
  }, [loggedIn, refresh]);
  useFocusEffect(load);

  const logout = () =>
    Alert.alert("Log out?", "Your plan and goals stay saved to your account.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          await clearSession();
          refresh();
        },
      },
    ]);

  if (user === null) return <Screen title="Profile"><LoginPrompt navigation={navigation} message="Save your own plan and set goals." /></Screen>;
  if (!profile) {
    return (
      <Screen title="Profile">
        {error ? <EmptyState icon="wifi-alert" title="Couldn't load your profile" message={error} action={<Button title="Try again" onPress={load} />} /> : <Loading />}
      </Screen>
    );
  }

  return (
    <Screen title="Profile">
      <View style={styles.identity}>
        <View style={styles.avatar} accessible={false}>
          <Text style={styles.initial}>{profile.name.trim().charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={type.title}>{profile.name}</Text>
          <Text style={type.muted}>{profile.email}</Text>
        </View>
      </View>
      <Card style={styles.details}>
        <Detail label="Age" value={profile.age} first />
        <Detail label="Weight" value={`${profile.weight} kg`} />
        <Detail label="Gender" value={profile.gender} />
      </Card>
      <Button title="Log out" icon="logout" variant="danger" onPress={logout} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  identity: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  initial: { ...type.display, color: colors.onAccent },
  details: { gap: 0, paddingVertical: spacing.xs },
  detail: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", minHeight: 54 },
  detailBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});

export default ProfileScreen;
