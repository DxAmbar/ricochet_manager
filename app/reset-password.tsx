import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../components/context/AuthContext";

export default function ResetPasswordScreen() {
  const { email: emailFromParams } = useLocalSearchParams<{ email?: string }>();
  const { changePassword } = useAuth();

  const [email, setEmail] = useState(emailFromParams || "");
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");

  const handleChange = async () => {
    if (!email || !newPass || !confirm) {
      Alert.alert("Atención", "Completa todos los campos");
      return;
    }
    if (newPass !== confirm) {
      Alert.alert("Error", "Las contraseñas no coinciden");
      return;
    }

    const ok = await changePassword(email as string, newPass);
    if (!ok) {
      Alert.alert("No encontrado", "No existe un usuario con ese correo");
      return;
    }

    Alert.alert("Listo", "Contraseña actualizada", [
      {
        text: "Ir a login",
        onPress: () => router.replace("/login"),
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#0f172a" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Recuperar contraseña 🔐</Text>
          <Text style={styles.subtitle}>
            Ingresa tu correo y define una nueva contraseña.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Correo"
            placeholderTextColor="#94a3b8"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Nueva contraseña"
            placeholderTextColor="#94a3b8"
            value={newPass}
            onChangeText={setNewPass}
            secureTextEntry
          />
          <TextInput
            style={styles.input}
            placeholder="Confirmar contraseña"
            placeholderTextColor="#94a3b8"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
          />

          <TouchableOpacity style={styles.btn} onPress={handleChange}>
            <Text style={styles.btnText}>Cambiar contraseña</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace("/login")}>
            <Text style={styles.back}>← Volver al login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#111827",
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  title: { color: "#fff", fontSize: 24, fontWeight: "700" },
  subtitle: { color: "#cbd5f5", marginBottom: 4 },
  input: {
    backgroundColor: "#1f2937",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    color: "#fff",
  },
  btn: {
    backgroundColor: "#22c55e",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 4,
  },
  btnText: { color: "#0f172a", fontWeight: "700" },
  back: { color: "#e2e8f0", textAlign: "center", marginTop: 14 },
});