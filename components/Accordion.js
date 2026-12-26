import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Card, listCard } from "./ui";
import { colors, spacing, type } from "../theme";

/** A list where tapping a line opens it. items: [{ title, icon?, content }] */
const Accordion = ({ items }) => {
  const [openTitle, setOpenTitle] = useState();
  return (
    <Card style={listCard}>
      {items.map(({ title, icon, content }, index) => {
        const open = title === openTitle;
        return (
          <View key={title} style={index > 0 && styles.border}>
            <Pressable
              onPress={() => setOpenTitle(open ? undefined : title)}
              accessibilityRole="button"
              accessibilityLabel={title}
              accessibilityState={{ expanded: open }}
              style={styles.header}
            >
              {icon ? <MaterialCommunityIcons name={icon} size={24} color={colors.accent} /> : null}
              <Text style={[type.label, styles.title]}>{title}</Text>
              <MaterialCommunityIcons name={open ? "chevron-up" : "chevron-down"} size={22} color={colors.textMuted} />
            </Pressable>
            {open ? <View style={styles.content}>{content}</View> : null}
          </View>
        );
      })}
    </Card>
  );
};

const styles = StyleSheet.create({
  border: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.lg, minHeight: 60, paddingHorizontal: spacing.lg },
  title: { flex: 1, fontSize: 16 },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.md },
});

export default Accordion;
