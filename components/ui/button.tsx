import React from "react";
import { StyleSheet, Text, TouchableOpacity, TouchableOpacityProps, ViewStyle } from "react-native";

type Props = TouchableOpacityProps & {
  title: string;
  style?: ViewStyle;
};

export default function Button({ title, style, ...rest }: Props) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      style={[styles.btn, style]}
      {...rest}
    >
      <Text style={styles.txt}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: "#f97316",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
    width: "100%",
  },
  txt: { color: "#fff", fontWeight: "700" },
});
