import * as Location from "expo-location";
import React from "react";
import { Alert, StyleSheet, View } from "react-native";
import Button from "./button";

type Coord = { latitude: number; longitude: number };

type Props = {
  title?: string;
  onResult: (coords: Coord | null) => void;
};

export default function LocationButton({ title = "Obtener ubicación", onResult }: Props) {
  const handlePress = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso denegado", "Necesitamos permiso para acceder a la ubicación.");
        onResult(null);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
      if (pos?.coords) {
        onResult({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        return;
      }
      onResult(null);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "No se pudo obtener la ubicación.");
      onResult(null);
    }
  };

  return (
    <View style={styles.root}>
      <Button title={title} onPress={handlePress} />
    </View>
  );
}

const styles = StyleSheet.create({ root: { marginVertical: 6 } });
