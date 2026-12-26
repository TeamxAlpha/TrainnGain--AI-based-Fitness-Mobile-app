import React, { useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, EmptyState, Loading, Screen } from "../components/ui";
import { colors, radius, spacing, type } from "../theme";

const BicepCurl = () => {
  const [facing, setFacing] = useState("front");
  const [permission, requestPermission] = useCameraPermissions();
  const insets = useSafeAreaInsets();

  if (!permission) return <Screen><Loading /></Screen>;

  if (!permission.granted) {
    return (
      <Screen>
        <EmptyState
          icon="camera-outline"
          title="Camera access needed"
          message="Prop up your phone and watch your form while you lift. Nothing is recorded."
          action={
            permission.canAskAgain ? (
              <Button title="Allow camera" onPress={requestPermission} />
            ) : (
              <Button title="Open Settings" onPress={() => Linking.openSettings()} />
            )
          }
        />
      </Screen>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={StyleSheet.absoluteFill} facing={facing} />
      <View style={[styles.panel, { marginBottom: Math.max(insets.bottom, spacing.lg) }]}>
        <Text style={type.heading}>Bicep curl</Text>
        <Text style={[type.muted, { color: colors.text }]}>Keep your elbow close to your side and lower the weight slowly. Rep counting isn&apos;t available yet.</Text>
        <Button title="Flip camera" icon="camera-flip-outline" variant="secondary" onPress={() => setFacing(facing === "back" ? "front" : "back")} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, justifyContent: "flex-end" },
  panel: { marginHorizontal: spacing.lg, padding: spacing.lg, gap: spacing.md, borderRadius: radius.lg, backgroundColor: "rgba(11,13,16,0.85)" },
});

export default BicepCurl;
