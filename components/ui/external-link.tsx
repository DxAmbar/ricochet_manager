import React from "react";
import { Linking, StyleSheet, Text, TouchableOpacity } from "react-native";

type Props = { url: string; label?: string };

export default function ExternalLink({ url, label }: Props) {
  const open = async () => {
    try {
      const can = await Linking.canOpenURL(url);
      if (!can) throw new Error("Cannot open URL");
      await Linking.openURL(url);
    } catch (e) {
      console.warn("Failed to open URL", e);
    }
  };

  return (
    <TouchableOpacity onPress={open} style={styles.root} accessibilityRole="link">
      <Text style={styles.text}>{label ?? url}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { paddingVertical: 6 },
  text: { color: "#60a5fa", textDecorationLine: "underline" },
});
