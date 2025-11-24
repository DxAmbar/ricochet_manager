import * as ImagePicker from "expo-image-picker";
import React from "react";
import { Alert, StyleSheet, View } from "react-native";
import Button from "./button";

type Props = {
  mode?: "camera" | "library";
  title?: string;
  onResult: (uri: string | null) => void;
};

export default function CameraButton({ mode = "camera", title, onResult }: Props) {
  const label = title ?? (mode === "camera" ? "Tomar foto" : "Galería");

  const handlePress = async () => {
    try {
      if (mode === "camera") {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permiso denegado", "Necesitamos permiso para usar la cámara.");
          onResult(null);
          return;
        }
        const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
        if (!result.canceled && result.assets?.[0]?.uri) {
          onResult(result.assets[0].uri);
          return;
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permiso denegado", "Necesitamos permiso para acceder a la galería.");
          onResult(null);
          return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
        if (!result.canceled && result.assets?.[0]?.uri) {
          onResult(result.assets[0].uri);
          return;
        }
      }
      onResult(null);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "No se pudo tomar/seleccionar la foto.");
      onResult(null);
    }
  };

  return (
    <View style={styles.root}>
      <Button title={label} onPress={handlePress} />
    </View>
  );
}

const styles = StyleSheet.create({ root: { width: "100%" } });
