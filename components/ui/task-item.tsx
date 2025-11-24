import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import React, { useState } from "react";
import {
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Task, useTodos } from "../context/TodosContext";
import ExternalLink from "./external-link";

export default function TaskItem({ task }: { task: Task }) {
  const { removeTask, toggleComplete, updateTask } = useTodos();
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes ?? "");
  const [imageUri, setImageUri] = useState<string | null>(task.imageUri ?? null);
  const [location, setLocation] = useState(task.location ?? null);
  const [address, setAddress] = useState(task.address ?? null);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return;
    const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
    if (!res.canceled && res.assets?.[0]?.uri) setImageUri(res.assets[0].uri);
  };

  const takePhoto = async () => {
    if (Platform.OS === "web") {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.capture = "environment";
      input.onchange = () => {
        const f = input.files?.[0];
        if (f) setImageUri(URL.createObjectURL(f));
      };
      input.click();
      return;
    }

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") return;
    const res = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!res.canceled && res.assets?.[0]?.uri) setImageUri(res.assets[0].uri);
  };

  const captureLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return;

    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Highest,
    });

    const lat = loc.coords.latitude;
    const lon = loc.coords.longitude;
    setLocation({ latitude: lat, longitude: lon });

    try {
      const geo = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
      if (geo?.[0]) {
        const g = geo[0];
        const full = `${g.street ?? ""} ${g.name ?? ""}, ${g.city ?? ""}, ${g.region ?? ""}, ${
          g.country ?? ""
        }`.replace(/(^[ ,]+|[ ,]+$)/g, "");
        setAddress(full);
      }
    } catch {
      setAddress(null);
    }
  };

  const saveEdit = async () => {
    await updateTask(task.id, {
      title: title.trim(),
      notes: notes.trim() || undefined,
      imageUri,
      location,
      address,
    });
    setOpen(false);
  };

  return (
    <View style={styles.card}>
      {/* CONTENIDO */}
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, task.completed && styles.done]}>{task.title}</Text>

        {task.notes ? <Text style={styles.notes}>{task.notes}</Text> : null}

        {task.imageUri && (
          <Image source={{ uri: task.imageUri }} style={styles.photo} />
        )}

        {task.location && (
          <View style={styles.locationRow}>
            <Text style={styles.locationText}>
              📍 {task.address ?? "Ubicación registrada"}
            </Text>

            <ExternalLink
              label="Ver"
              url={`https://www.google.com/maps/search/?api=1&query=${task.location.latitude},${task.location.longitude}`}
            />
          </View>
        )}
      </View>

      {/* ACCIONES */}
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() => toggleComplete(task.id)}
          style={[styles.actionBtn, task.completed && styles.actionBtnOk]}
        >
          <Text style={styles.actionIcon}>{task.completed ? "↺" : "✓"}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setOpen(true)} style={styles.actionBtn}>
          <Text style={styles.actionIcon}>✎</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => removeTask(task.id)}
          style={[styles.actionBtn, styles.actionBtnDelete]}
        >
          <Text style={styles.actionIcon}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* MODAL */}
      <Modal visible={open} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Editar tarea</Text>

            <TextInput
              value={title}
              onChangeText={setTitle}
              style={styles.input}
              placeholder="Título"
              placeholderTextColor="#94a3b8"
            />

            <TextInput
              value={notes}
              onChangeText={setNotes}
              style={[styles.input, { height: 90 }]}
              placeholder="Notas"
              placeholderTextColor="#94a3b8"
              multiline
            />

            {/* ACCIONES EDICIÓN */}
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

            {imageUri && <Image source={{ uri: imageUri }} style={styles.preview} />}

            <TouchableOpacity style={styles.saveBtn} onPress={saveEdit}>
              <Text style={styles.saveBtnText}>Guardar cambios</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setOpen(false)}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  /* carta GLASS */
  card: {
    flexDirection: "row",
    backgroundColor: "rgba(2,6,23,0.55)",
    padding: 14,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.25)",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,

    ...(Platform.OS === "web"
      ? {
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
        }
      : {}),
  },

  title: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "900",
  },
  done: {
    textDecorationLine: "line-through",
    opacity: 0.6,
  },
  notes: {
    color: "#cbd5f5",
    fontSize: 13,
    marginTop: 4,
  },

  photo: {
    width: "100%",
    height: 170,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.25)",
  },

  /* LOCATION */
  locationRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  locationText: {
    color: "#e2e8f0",
    fontSize: 12,
    maxWidth: "75%",
  },

  /* ACTIONS */
  actions: {
    marginLeft: 16,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  actionBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(31,41,55,0.9)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.35)",
  },
  actionBtnOk: {
    backgroundColor: "#22c55e",
  },
  actionBtnDelete: {
    backgroundColor: "#ef4444",
  },
  actionIcon: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
  },

  /* MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "rgba(2,6,23,0.92)",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.35)",
    gap: 12,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 4,
  },

  input: {
    backgroundColor: "#0f172a",
    color: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.25)",
  },

  row: {
    flexDirection: "row",
    gap: 10,
  },

  smallBtn: {
    backgroundColor: "#1f2937",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  smallBtnText: {
    color: "#e2e8f0",
    fontWeight: "800",
  },

  preview: {
    width: "100%",
    height: 160,
    borderRadius: 12,
    marginTop: 6,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.25)",
  },

  saveBtn: {
    backgroundColor: "#06b6d4",
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 6,
  },
  saveBtnText: {
    color: "#031318",
    fontWeight: "900",
    textAlign: "center",
    fontSize: 15,
  },

  cancelText: {
    color: "#94a3b8",
    textAlign: "center",
    marginTop: 4,
  },
});
