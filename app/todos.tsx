import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import React, { useState } from "react";
import {
    Alert,
    FlatList,
    Image,
    Linking,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useTodos } from "../components/context/TodosContext";

export default function TodosScreen() {
  const { todos, addTask, removeTask, toggleComplete } = useTodos();

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [address, setAddress] = useState<string>("");

  // ---- Galería ----
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso denegado", "Necesitamos permiso para acceder a las fotos.");
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      quality: 0.6,
      base64: false,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });

    if (!res.canceled && res.assets && res.assets.length > 0) {
      setImageUri(res.assets[0].uri);
    }
  };

  // ---- Cámara ----
  const takePhoto = async () => {
    // WEB: use file input (capture hint) when running on web
    if (Platform.OS === "web") {
      try {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.capture = "environment"; // try to open camera when supported

        input.onchange = () => {
          const file = input.files?.[0];
          if (!file) return;
          const url = URL.createObjectURL(file);
          setImageUri(url);
        };

        input.click();
      } catch (e) {
        console.log("Web camera fallback error", e);
        Alert.alert("Error", "No fue posible abrir la cámara en web.");
      }

      return;
    }

    // Mobile: expo-image-picker flow
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso denegado", "Necesitamos permiso para la cámara.");
      return;
    }

    const res = await ImagePicker.launchCameraAsync({ quality: 0.6, base64: false });

    if (!res.canceled && res.assets && res.assets.length > 0) {
      setImageUri(res.assets[0].uri);
    }
  };

  // ---- Ubicación + reverseGeocode ----
  const captureLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso denegado", "Necesitamos permiso para acceder a la ubicación.");
      return;
    }

    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Highest,
    });

    const lat = loc.coords.latitude;
    const lon = loc.coords.longitude;

    setLocation({ latitude: lat, longitude: lon });

    try {
      const geo = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
      if (geo && geo.length > 0) {
        const g = geo[0];
        const fullAddress = `${g.street ?? ""} ${g.name ?? ""}, ${g.city ?? ""}, ${g.region ?? ""}, ${
          g.country ?? ""
        }`.replace(/(^[ ,]+|[ ,]+$)/g, "");
        setAddress(fullAddress);
      } else {
        setAddress("");
      }
    } catch (e) {
      console.warn("reverse geocode failed", e);
      setAddress("");
    }
  };

  // ---- Guardar tarea ----
  const handleAdd = async () => {
    if (!title.trim()) {
      Alert.alert("Valida", "Agrega un título para la tarea");
      return;
    }

    await addTask({
      title: title.trim(),
      notes: notes.trim() || undefined,
      imageUri,
      location,
      address: address || null,
      completed: false,
    });

    setTitle("");
    setNotes("");
    setImageUri(null);
    setLocation(null);
    setAddress("");
  };

  return (
    <View style={styles.root}>
      <View style={styles.form}>
        <Text style={styles.label}>Título</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          style={styles.input}
          placeholder="Comprar verduras"
          placeholderTextColor="#94a3b8"
        />

        <Text style={styles.label}>Notas</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          style={[styles.input, { height: 80 }]}
          multiline
          placeholder="Opcional"
          placeholderTextColor="#94a3b8"
        />

        {/* Botones periféricos */}
        <View style={styles.row}>
          <TouchableOpacity style={styles.smallBtn} onPress={pickImage}>
            <Text style={styles.smallBtnText}>Galería</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.smallBtn} onPress={takePhoto}>
            <Text style={styles.smallBtnText}>Cámara</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.smallBtn} onPress={captureLocation}>
            <Text style={styles.smallBtnText}>Ubicación</Text>
          </TouchableOpacity>
        </View>

        {/* Vista previa de foto */}
        {imageUri && <Image source={{ uri: imageUri }} style={styles.preview} />}

        {/* Dirección y coordenadas en el formulario */}
        {location && (
          <View style={{ marginTop: 6 }}>
            {address ? (
              <>
                <Text style={styles.meta}>🏠 Dirección: {address}</Text>
                <Text style={styles.metaCoords}>
                  (Lat: {location.latitude.toFixed(5)} · Lon: {location.longitude.toFixed(5)})
                </Text>
              </>
            ) : (
              <Text style={styles.meta}>
                Lat: {location.latitude.toFixed(5)} · Lon: {location.longitude.toFixed(5)}
              </Text>
            )}
          </View>
        )}

        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.addBtnText}>Agregar tarea</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de tareas guardadas */}
      <FlatList
        data={todos}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.titleItem,
                  item.completed && { textDecorationLine: "line-through" },
                ]}
              >
                {item.title}
              </Text>

              {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}

              {/* Dirección y botón Ver en cada tarjeta */}
              {item.location && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginTop: 6,
                    justifyContent: "space-between",
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={styles.meta}>
                      📍 {item.address ?? "Ubicación registrada"}
                    </Text>
                    <Text style={styles.metaCoords}>
                      Lat: {item.location.latitude.toFixed(4)} · Lon:{" "}
                      {item.location.longitude.toFixed(4)}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => {
                      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${item.location!.latitude},${item.location!.longitude}`
                      )}`;
                      Linking.openURL(url).catch(() => {});
                    }}
                    style={styles.viewBtn}
                  >
                    <Text style={styles.viewBtnText}>Ver</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {item.imageUri && <Image source={{ uri: item.imageUri }} style={styles.thumb} />}

            <View style={{ marginLeft: 8 }}>
              <TouchableOpacity
                onPress={() => toggleComplete(item.id)}
                style={styles.actionBtn}
              >
                <Text>{item.completed ? "↺" : "✓"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => removeTask(item.id)}
                style={[styles.actionBtn, { marginTop: 8 }]}
              >
                <Text>✕</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0f172a" },
  form: { padding: 16 },
  label: { color: "#e2e8f0", marginBottom: 6 },
  input: {
    backgroundColor: "#111827",
    color: "#fff",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    marginTop: 4,
  },
  smallBtn: {
    backgroundColor: "#1f2937",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  smallBtnText: { color: "#e2e8f0" },
  addBtn: {
    backgroundColor: "#06b6d4",
    padding: 12,
    borderRadius: 10,
    marginTop: 8,
    alignItems: "center",
  },
  addBtnText: { color: "#031018", fontWeight: "700" },
  preview: {
    width: "100%",
    height: 160,
    borderRadius: 10,
    marginTop: 8,
  },
  meta: { color: "#94a3b8", marginTop: 4 },
  metaCoords: { color: "#64748b", fontSize: 12, marginTop: 2 },
  card: {
    flexDirection: "row",
    backgroundColor: "#0b1220",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: "center",
  },
  thumb: { width: 64, height: 64, borderRadius: 8, marginLeft: 8 },
  titleItem: { color: "#fff", fontWeight: "700" },
  notes: { color: "#cbd5f5", fontSize: 12 },
  actionBtn: {
    backgroundColor: "#1f2937",
    padding: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  viewBtn: {
    backgroundColor: "#06b6d4",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  viewBtnText: { color: "#031318", fontWeight: "700" },
});
