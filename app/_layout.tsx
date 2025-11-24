import { Stack, usePathname, useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import * as Animatable from "react-native-animatable";
import { AuthProvider, useAuth } from "../components/context/AuthContext";
import { CartProvider, useCart } from "../components/context/CartContext";
import { NotificationProvider } from "../components/context/NotificationContext";
import { TodosProvider } from "../components/context/TodosContext";

function RootLayoutNav() {
  const pathname = usePathname() ?? "/";
  const { user } = useAuth();

  // Rutas donde NO queremos ver el carrito
  const hideOnRoutes = ["/login", "/register", "/reset-password"];

  const shouldShowCart = !!user && !hideOnRoutes.includes(pathname);

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#020617" },
          headerTintColor: "#e5e7eb",
        }}
      />
      {shouldShowCart && <CartFab />}
    </>
  );
}

export default function RootLayout() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <TodosProvider>
          <CartProvider>
            <RootLayoutNav />
          </CartProvider>
        </TodosProvider>
      </AuthProvider>
    </NotificationProvider>
  );
}

function CartFab() {
  const router = useRouter();
  const { totalItems, totalAmount } = useCart();
  const animRef = useRef<any>(null);
  const prev = useRef<number>(totalItems);

  useEffect(() => {
    if (totalItems > prev.current) {
      // play a pulse animation on add
      animRef.current?.pulse(600);
    }
    prev.current = totalItems;
  }, [totalItems]);

  return (
    <Animatable.View ref={animRef} useNativeDriver={true}>
      <TouchableOpacity
        onPress={() => router.push(("/cart" as unknown) as any)}
        style={styles.fab}
      >
        <Text style={styles.fabText}>🛒</Text>
        <Text style={styles.fabSub}>{totalItems > 0 ? `$${Math.round(totalAmount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}` : ""}</Text>
        {totalItems > 0 && (
          <Animatable.View animation="bounceIn" style={styles.badge}>
            <Text style={styles.badgeText}>{totalItems}</Text>
          </Animatable.View>
        )}
      </TouchableOpacity>
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    right: 16,
    bottom: 28,
    backgroundColor: "#0ea5a4",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  fabText: { color: "#fff", fontWeight: "800" },
  fabSub: { color: "#d1fae5", fontSize: 12 },
  badge: { position: "absolute", top: -6, right: -6, backgroundColor: "#ef4444", width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  badgeText: { color: "#fff", fontWeight: "800", fontSize: 12 },
});

