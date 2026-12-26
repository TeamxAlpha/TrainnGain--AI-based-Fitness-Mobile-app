// One place for the app's look. Gold comes from the Train & Gain logo.
export const colors = {
  background: "#0B0D10",
  surface: "#15181D",
  surfaceRaised: "#1F242B",
  border: "#2A3038",
  text: "#F4F2EC",
  textMuted: "#A0A6B0",
  accent: "#E2B23C",
  accentSoft: "#2B2413",
  onAccent: "#15110A",
  success: "#5CC98A",
  danger: "#FF7A6E",
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radius = { sm: 8, md: 12, lg: 18 };

export const fonts = {
  heading: "BarlowCondensed_700Bold",
  headingMedium: "BarlowCondensed_600SemiBold",
};

export const type = {
  display: { fontFamily: fonts.heading, fontSize: 40, lineHeight: 44, color: colors.text },
  title: { fontFamily: fonts.heading, fontSize: 26, lineHeight: 30, color: colors.text },
  heading: { fontFamily: fonts.headingMedium, fontSize: 21, lineHeight: 26, color: colors.text },
  body: { fontSize: 16, lineHeight: 23, color: colors.text },
  label: { fontSize: 15, lineHeight: 20, fontWeight: "600", color: colors.text },
  muted: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
};
