import React from "react";
import { StyleSheet, Text } from "react-native";

type Props = { name?: string };

export default function IconSymbol({ name = "●" }: Props) {
  return <Text style={styles.icon}>{name}</Text>;
}

const styles = StyleSheet.create({ icon: { color: "#fff", fontSize: 16 } });
