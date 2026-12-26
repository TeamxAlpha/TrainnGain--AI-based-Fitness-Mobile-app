import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, spacing, type } from "../theme";

const HIT_SIZE = 48;

/**
 * Page layout. Tab pages pass a `title`; pages with a navigation header do not.
 * `footer` stays fixed at the bottom, above the home indicator.
 */
export const Screen = ({ title, subtitle, footer, children, scrollRef }) => {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={title ? 0 : insets.top + 44}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.content,
          { paddingTop: title ? insets.top + spacing.lg : spacing.lg, paddingBottom: footer || title ? spacing.xl : insets.bottom + spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {title ? (
          <View style={styles.pageHeader}>
            <Text style={type.display} accessibilityRole="header">{title}</Text>
            {subtitle ? <Text style={[type.body, styles.mutedText]}>{subtitle}</Text> : null}
          </View>
        ) : null}
        {children}
      </ScrollView>
      {footer ? <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
};

export const Button = ({ title, onPress, icon, variant = "primary", loading = false, disabled = false, style }) => {
  const color = { primary: colors.onAccent, secondary: colors.text, danger: colors.danger }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        variant === "primary" ? styles.buttonPrimary : styles.buttonSecondary,
        (pressed || disabled) && styles.dimmed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon ? <MaterialCommunityIcons name={icon} size={20} color={color} /> : null}
          <Text style={[type.label, { fontSize: 16, color }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
};

export const IconButton = ({ icon, label, onPress, color = colors.textMuted, disabled = false }) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={({ pressed }) => [styles.iconButton, (pressed || disabled) && styles.dimmed]}
  >
    <MaterialCommunityIcons name={icon} size={22} color={color} />
  </Pressable>
);

export const Card = ({ children, style }) => <View style={[styles.card, style]}>{children}</View>;

export const SectionTitle = ({ children }) => (
  <Text style={[type.title, styles.sectionTitle]} accessibilityRole="header">{children}</Text>
);

/** A tappable line with an icon. Put several inside a <Card style={listCard}>. */
export const ListRow = ({ icon, title, detail, onPress, last = false }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={title}
    accessibilityHint={detail}
    style={({ pressed }) => [styles.row, !last && styles.rowBorder, pressed && styles.rowPressed]}
  >
    <MaterialCommunityIcons name={icon} size={24} color={colors.accent} />
    <View style={styles.flex}>
      <Text style={[type.label, { fontSize: 16 }]}>{title}</Text>
      {detail ? <Text style={type.muted}>{detail}</Text> : null}
    </View>
    <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
  </Pressable>
);

export const Stat = ({ value, label }) => (
  <View style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
    <Text style={[type.display, { fontSize: 34, lineHeight: 38 }]}>{value}</Text>
    <Text style={type.muted}>{label}</Text>
  </View>
);

export const Field = ({ label, error, secureTextEntry, unit, ...inputProps }) => {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  return (
    <View style={styles.field}>
      <Text style={type.label}>{label}</Text>
      <View style={[styles.inputBox, focused && styles.inputFocused, error && styles.inputError]}>
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          secureTextEntry={secureTextEntry && hidden}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.accent}
          keyboardAppearance="dark"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {unit ? <Text style={[type.muted, styles.unit]}>{unit}</Text> : null}
        {secureTextEntry ? (
          <IconButton icon={hidden ? "eye-outline" : "eye-off-outline"} label={hidden ? "Show password" : "Hide password"} onPress={() => setHidden(!hidden)} />
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

/** Pick one of a few options: [{ value, label }] */
export const Choice = ({ label, options, value, onChange, error }) => (
  <View style={styles.field}>
    <Text style={type.label}>{label}</Text>
    <View style={styles.choices} accessibilityRole="radiogroup">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected }}
            style={[styles.choice, selected && styles.choiceSelected]}
          >
            <Text style={[type.label, selected && { color: colors.onAccent }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
    {error ? <Text style={styles.errorText}>{error}</Text> : null}
  </View>
);

export const Notice = ({ children, tone = "error" }) => (
  <View style={styles.notice} accessibilityRole="alert">
    <MaterialCommunityIcons name={tone === "error" ? "alert-circle-outline" : "information-outline"} size={20} color={tone === "error" ? colors.danger : colors.accent} />
    <Text style={[type.muted, styles.flex, { color: colors.text }]}>{children}</Text>
  </View>
);

export const EmptyState = ({ icon, title, message, action }) => (
  <View style={styles.empty}>
    <MaterialCommunityIcons name={icon} size={44} color={colors.accent} />
    <Text style={[type.title, styles.center]}>{title}</Text>
    <Text style={[type.body, styles.mutedText, styles.center]}>{message}</Text>
    {action}
  </View>
);

export const LoginPrompt = ({ navigation, message }) => (
  <EmptyState
    icon="account-circle-outline"
    title="Log in to continue"
    message={message}
    action={
      <View style={styles.promptButtons}>
        <Button title="Log in" onPress={() => navigation.navigate("Login")} />
        <Button title="Create account" variant="secondary" onPress={() => navigation.navigate("Signup")} />
      </View>
    }
  />
);

const SLOW_AFTER_MS = 5000;

export const Loading = () => {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.accent} size="large" accessibilityLabel="Loading" />
      {slow ? <Text style={[type.muted, styles.center]}>Still loading. The first time can take up to a minute.</Text> : null}
    </View>
  );
};

/** Exercise pictures come from other websites, so an icon shows until one loads. */
export const ExerciseImage = ({ uri, style, iconSize = 28 }) => {
  const [loadedUri, setLoadedUri] = useState();
  return (
    <View style={[styles.imageFallback, style]}>
      <MaterialCommunityIcons name="dumbbell" size={iconSize} color={colors.accent} />
      {uri ? (
        <Image
          key={uri}
          source={{ uri }}
          onLoad={() => setLoadedUri(uri)}
          style={[styles.exerciseImage, loadedUri !== uri && styles.hidden]}
          accessibilityIgnoresInvertColors
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  mutedText: { color: colors.textMuted },
  dimmed: { opacity: 0.55 },
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: spacing.lg + 4, gap: spacing.lg },
  pageHeader: { gap: spacing.xs, marginBottom: spacing.sm },
  footer: {
    paddingHorizontal: spacing.lg + 4,
    paddingTop: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  button: {
    minHeight: 54,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  buttonPrimary: { backgroundColor: colors.accent },
  buttonSecondary: { backgroundColor: colors.surfaceRaised },
  iconButton: { width: HIT_SIZE, height: HIT_SIZE, alignItems: "center", justifyContent: "center" },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  sectionTitle: { marginTop: spacing.md },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.md + 2, minHeight: 60 },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rowPressed: { backgroundColor: colors.surfaceRaised },
  stat: { flex: 1 },
  field: { gap: spacing.sm },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  inputFocused: { borderColor: colors.accent },
  inputError: { borderColor: colors.danger },
  input: { flex: 1, minWidth: 0, minHeight: 50, paddingHorizontal: spacing.lg, fontSize: 17, color: colors.text },
  unit: { paddingRight: spacing.lg },
  errorText: { fontSize: 14, lineHeight: 19, color: colors.danger },
  choices: { flexDirection: "row", gap: spacing.sm },
  choice: {
    flex: 1,
    minHeight: HIT_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
  },
  choiceSelected: { backgroundColor: colors.accent },
  notice: { flexDirection: "row", gap: spacing.md, padding: spacing.lg, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  empty: { flexGrow: 1, alignItems: "center", justifyContent: "center", gap: spacing.md, paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg },
  promptButtons: { alignSelf: "stretch", gap: spacing.md, marginTop: spacing.md },
  loading: { flexGrow: 1, justifyContent: "center", gap: spacing.lg, paddingVertical: spacing.xxl * 2 },
  exerciseImage: { ...StyleSheet.absoluteFill, width: "100%", height: "100%", backgroundColor: "#FFFFFF", resizeMode: "contain" },
  hidden: { opacity: 0 },
  imageFallback: { backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center", overflow: "hidden" },
});

/** Card style for a group of ListRows */
export const listCard = { padding: 0, gap: 0, overflow: "hidden" };
