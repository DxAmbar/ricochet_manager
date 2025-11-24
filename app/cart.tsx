import React from "react";
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useCart } from "../components/context/CartContext";

const formatPrice = (value: number) => {
  return "$" + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function CartScreen() {
  const { items, totalItems, totalAmount, removeItem, clearCart, updateQuantity } = useCart();

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Carrito</Text>

      {items.length === 0 ? (
        <Text style={styles.empty}>El carrito está vacío.</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                {item.extras.length > 0 ? (
                  <Text style={styles.extras}>Extras: {item.extras.map((e) => e.name).join(", ")}</Text>
                ) : null}
                <Text style={styles.price}>{formatPrice((item.basePrice + item.extras.reduce((s, e) => s + e.price, 0)) * item.quantity)}</Text>
              </View>

              <View style={styles.qtyWrap}>
                <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity - 1)} style={styles.qtyBtn}>
                  <Text style={{ color: "#fff" }}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.quantity}</Text>
                <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity + 1)} style={styles.qtyBtn}>
                  <Text style={{ color: "#fff" }}>+</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={() => removeItem(item.id)} style={styles.removeBtn}>
                <Text style={{ color: "#fff" }}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      <View style={styles.footer}>
        <Text style={styles.total}>Items: {totalItems} · Total: {formatPrice(totalAmount)}</Text>
        <TouchableOpacity
          style={styles.clear}
          onPress={() =>
            Alert.alert("Vaciar carrito", "¿Deseas vaciar el carrito?", [
              { text: "Cancelar", style: "cancel" },
              { text: "Sí", style: "destructive", onPress: () => clearCart() },
            ])
          }
        >
          <Text style={{ color: "#fff" }}>Vaciar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 16, backgroundColor: "#020617" },
  title: { color: "#fff", fontSize: 20, fontWeight: "800", marginBottom: 12 },
  empty: { color: "#94a3b8" },
  row: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.03)", padding: 12, borderRadius: 10, marginBottom: 8, alignItems: "center" },
  name: { color: "#fff", fontWeight: "700" },
  extras: { color: "#94a3b8", marginTop: 4 },
  price: { color: "#f97316", fontWeight: "700", marginTop: 6 },
  removeBtn: { backgroundColor: "#ef4444", padding: 8, borderRadius: 8, marginLeft: 8 },
  qtyWrap: { flexDirection: "row", alignItems: "center", marginLeft: 8 },
  qtyBtn: { backgroundColor: "#0ea5a4", paddingHorizontal: 8, paddingVertical: 6, borderRadius: 6 },
  qtyText: { color: "#fff", paddingHorizontal: 8, fontWeight: "700" },
  footer: { marginTop: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  total: { color: "#fff", fontWeight: "700" },
  clear: { backgroundColor: "#b91c1c", padding: 10, borderRadius: 8 },
});
