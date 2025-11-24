import * as Haptics from "expo-haptics";
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

type Props = {
  onPress?: () => void;
  label?: string;
};

export default function HapticTab({ onPress, label = "Tab" }: Props) {
  const handle = async () => {
    try {
      await Haptics.selectionAsync();
    } finally {
      onPress?.();
    }
  };

  return (
    <TouchableOpacity onPress={handle} style={styles.root}>
      <Text style={styles.txt}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({ root: { padding: 8 }, txt: { color: "#fff" } });
