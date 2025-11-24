import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = { title: string; children: React.ReactNode };

export default function Collapsible({ title, children }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.root}>
      <TouchableOpacity onPress={() => setOpen((s) => !s)} style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.indicator}>{open ? "▾" : "▸"}</Text>
      </TouchableOpacity>
      {open ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { marginVertical: 6 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 8 },
  title: { color: "#fff", fontWeight: "700" },
  indicator: { color: "#94a3b8" },
  body: { padding: 8 },
});
