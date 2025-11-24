import React from "react";
import { StyleSheet, Text, View, ViewProps } from "react-native";

type Props = ViewProps & {
  children: React.ReactNode;
  subtitle?: string;
};

export default function Title({ children, subtitle, style, ...rest }: Props) {
  return (
    <View style={[styles.root, style]} {...rest}>
      <Text style={styles.title}>{children}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { marginVertical: 6 },
  title: { color: "#fff", fontSize: 18, fontWeight: "700" },
  subtitle: { color: "#94a3b8", fontSize: 13, marginTop: 4 },
});
