import { Link, router } from "expo-router";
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

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [fails, setFails] = useState(0); 

  const handleLogin = async () => {
    const ok = await login(email.trim(), pass);
    if (!ok) {
      const newFails = fails + 1;
      setFails(newFails);

      if (newFails >= 4) {
        
        Alert.alert(
          "Demasiados intentos",
          "Por seguridad debes cambiar tu contraseña.",
          [
            {
              text: "Ir a cambiar",
              onPress: () => router.replace({ pathname: "/reset-password", params: { email } } as any),
            },
          ]
        );
        return;
      }

      Alert.alert("Error", "Usuario o contraseña incorrecta");
      return;
    }

  
    setFails(0);
    router.replace("/home");
  };

  const goToReset = () => {
    router.push({ pathname: "/reset-password", params: { email } } as any);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#0f172a" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Bienvenido a nuestra pizzeria</Text>
          <Text style={styles.subtitle}>Inicia sesión para ver tus pedidos</Text>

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
            placeholder="Contraseña"
            placeholderTextColor="#94a3b8"
            value={pass}
            onChangeText={setPass}
            secureTextEntry
          />

          <TouchableOpacity style={styles.btn} onPress={handleLogin}>
            <Text style={styles.btnText}>Ingresar</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={goToReset}>
            <Text style={styles.forgot}>¿Olvidaste la contraseña?</Text>
          </TouchableOpacity>

          <Link href="/register" style={styles.link}>
            ¿No tienes cuenta? <Text style={{ fontWeight: "700" }}>Regístrate</Text>
          </Link>

          {fails > 0 && fails < 4 && (
            <Text style={styles.attempts}>
              Intentos fallidos: {fails}/4
            </Text>
          )}
          {fails >= 4 && (
            <Text style={[styles.attempts, { color: "#f43f5e" }]}>
              Por seguridad debes cambiar la contraseña.
            </Text>
          )}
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
  title: { color: "#fff", fontSize: 26, fontWeight: "700" },
  subtitle: { color: "#cbd5f5", marginBottom: 4 },
  input: {
    backgroundColor: "#1f2937",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    color: "#fff",
  },
  btn: {
    backgroundColor: "#38bdf8",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 4,
  },
  btnText: { color: "#0f172a", fontWeight: "700" },
  link: { color: "#e2e8f0", textAlign: "center", marginTop: 12 },
  forgot: { color: "#f97316", textAlign: "center", marginTop: 8 },
  attempts: { textAlign: "center", color: "#e2e8f0", marginTop: 6, fontSize: 12 },
});