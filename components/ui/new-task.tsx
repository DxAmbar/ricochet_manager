import * as Location from "expo-location";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTodos } from "../context/TodosContext";
import Button from "./button";
import CameraButton from "./camera-button";

export default function NewTask({ onDone }: { onDone?: () => void }) {
  const { addTask } = useTodos();

  const [title, setTitle] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [address, setAddress] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setTitle("");
    setPhotoUri(null);
    setLocation(null);
    setAddress("");
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await addTask({
        title: title.trim(),
        notes: undefined,
        imageUri: photoUri,
        location: location,
        address: address || null,
        completed: false,
      });
      resetForm();
      onDone?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      {/*GLASS Carta + BRANDING */}
      <View style={styles.glassCard}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.brandTitle}>Pizzería Ricochet 🍕</Text>
            <Text style={styles.brandSubtitle}>
              Registrar tarea con foto y ubicación
            </Text>
          </View>

          {/* Botoncito cancelar de arriba */}
          <TouchableOpacity onPress={resetForm} style={styles.cancelPill}>
            <Text style={styles.cancelPillText}>Cancelar</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionLabel}>Nueva tarea</Text>

        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Título de la tarea"
          placeholderTextColor="#94a3b8"
          style={styles.input}
        />

        {/* UBICACIÓN */}
        {location ? (
          <View style={styles.locationBox}>
            <View style={styles.locationHeader}>
              <Text style={styles.locationLabel}>📍 Ubicación registrada</Text>

              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity
                  onPress={() => {
                    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${location.latitude},${location.longitude}`
                    )}`;
                    Linking.openURL(url).catch(() => {
                      Alert.alert("Error", "No se pudo abrir la ubicación.");
                    });
                  }}
                  style={styles.locationLink}
                >
                  <Text style={styles.locationLinkText}>Ver</Text>
                </TouchableOpacity>

                {/*Quitar ubicación */}
                <TouchableOpacity
                  onPress={() => {
                    setLocation(null);
                    setAddress("");
                  }}
                  style={styles.removeMini}
                >
                  <Text style={styles.removeMiniText}>Quitar</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.locationCoords}>
              {address?.length ? address : "Dirección no disponible"}
            </Text>
          </View>
        ) : (
          <Text style={styles.meta}>Ubicación: sin capturar</Text>
        )}

        {/* FOTO */}
        {photoUri ? (
          <View style={{ marginTop: 6 }}>
            <Image source={{ uri: photoUri }} style={styles.preview} />

            {/* quitar foto */}
            <TouchableOpacity
              style={styles.removePhotoBtn}
              onPress={() => setPhotoUri(null)}
            >
              <Text style={styles.removePhotoText}>Quitar foto</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* BOTONES */}
        <View style={styles.buttonStack}>
          <CameraButton mode="camera" onResult={(u) => u && setPhotoUri(u)} />
          <CameraButton
            mode="library"
            title="Seleccionar foto"
            onResult={(u) => u && setPhotoUri(u)}
          />

          <Button
            title="Obtener ubicación"
            onPress={async () => {
              try {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== "granted") {
                  Alert.alert("Permiso denegado", "No podemos acceder a tu ubicación.");
                  return;
                }

                const loc = await Location.getCurrentPositionAsync({
                  accuracy: Location.Accuracy.Highest,
                });

                const lat = loc.coords.latitude;
                const lon = loc.coords.longitude;
                setLocation({ latitude: lat, longitude: lon });

                try {
                  const geo = await Location.reverseGeocodeAsync({
                    latitude: lat,
                    longitude: lon,
                  });
                  if (geo && geo.length > 0) {
                    const g = geo[0];
                    const fullAddress =
                      `${g.street ?? ""} ${g.name ?? ""}, ${g.city ?? ""}, ${g.region ?? ""}, ${g.country ?? ""}`
                        .replace(/(^[ ,]+|[ ,]+$)/g, "");
                    setAddress(fullAddress);
                  } else {
                    setAddress("");
                  }
                } catch (e) {
                  console.warn("reverse geocode failed", e);
                  setAddress("");
                }
              } catch (err) {
                console.error(err);
                Alert.alert("Error", "No se pudo obtener la ubicación.");
              }
            }}
          />

          {/* fila de Limpiar y guardar */}
          <View style={styles.bottomRow}>
            <TouchableOpacity onPress={resetForm} style={styles.clearBtn}>
              <Text style={styles.clearBtnText}>Limpiar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSave}
              disabled={saving}
              style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            >
              <Text style={styles.saveBtnText}>
                {saving ? "Guardando..." : "Guardar"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: 10, paddingTop: 6 },

  /*  GLASS */
  glassCard: {
    backgroundColor: "rgba(2, 6, 23, 0.65)",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.25)",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 8,

    ...(Platform.OS === "web"
      ? ({
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
        } as any)
      : {}),
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  /* BRANDING */
  brandTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 0.2,
  },
  brandSubtitle: {
    color: "#cbd5f5",
    fontSize: 12,
    marginTop: 2,
  },

  cancelPill: {
    backgroundColor: "rgba(239,68,68,0.9)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  cancelPillText: { color: "#fff", fontWeight: "800", fontSize: 12 },

  sectionLabel: {
    color: "#f97316",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 6,
    marginTop: 4,
  },

  input: {
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    color: "#fff",
    paddingHorizontal: 12,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.25)",
    marginBottom: 8,
  },

  meta: { color: "#94a3b8", marginBottom: 8 },

  preview: {
    width: "100%",
    height: 175,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.28)",
  },

  removePhotoBtn: {
    marginTop: 8,
    alignSelf: "flex-end",
    backgroundColor: "rgba(239,68,68,0.15)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.45)",
  },
  removePhotoText: { color: "#fecaca", fontWeight: "800", fontSize: 12 },

  buttonStack: {
    gap: 12,
    marginTop: 12,
  },

  locationBox: {
    marginTop: 6,
    marginBottom: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "rgba(11,18,32,0.9)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.2)",
  },
  locationHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  locationLabel: {
    color: "#f97316",
    fontWeight: "800",
  },
  locationCoords: {
    color: "#e2e8f0",
    fontSize: 12,
    marginTop: 6,
    lineHeight: 16,
  },
  locationLink: {
    backgroundColor: "#06b6d4",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  locationLinkText: {
    color: "#031318",
    fontWeight: "900",
    fontSize: 12,
  },

  removeMini: {
    backgroundColor: "rgba(148,163,184,0.12)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.35)",
  },
  removeMiniText: { color: "#e2e8f0", fontWeight: "800", fontSize: 12 },

  bottomRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 2,
  },

  clearBtn: {
    flex: 1,
    backgroundColor: "rgba(148,163,184,0.18)",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.35)",
  },
  clearBtnText: { color: "#e2e8f0", fontWeight: "900" },

  saveBtn: {
    flex: 1,
    backgroundColor: "#22c55e",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  saveBtnText: {
    color: "#062015",
    fontWeight: "900",
    fontSize: 15,
  },
});
