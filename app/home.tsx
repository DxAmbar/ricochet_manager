import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    BackHandler,
    FlatList,
    ImageBackground,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import * as Animatable from "react-native-animatable";
import { useAuth } from "../components/context/AuthContext";
import { useCart } from "../components/context/CartContext";
import { useTodos } from "../components/context/TodosContext";
import Collapsible from "../components/ui/collapsible";
import NewTask from "../components/ui/new-task";
import TaskItem from "../components/ui/task-item";
import { PIZZAS, Pizza } from "../constants/pizzas";

// formatea 6990 -> "$6.990"
const formatPrice = (value: number) => {
  return "$" + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const { addItem, totalItems, totalAmount } = useCart();
  const { todos, loading } = useTodos();

  const [selected, setSelected] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);

  // estado para el modal de extras
  const [extrasVisible, setExtrasVisible] = useState(false);
  const [currentPizza, setCurrentPizza] = useState<Pizza | null>(null);
  const [selectedExtras, setSelectedExtras] = useState<
    Record<string, boolean>
  >({});

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  // manejo del botón físico "atrás" en Android
  useEffect(() => {
    if (Platform.OS !== "android") return;

    const onBackPress = () => {
      Alert.alert("Salir", "¿Deseas salir de la aplicación?", [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Salir",
          style: "destructive",
          onPress: async () => {
            try {
              await logout();
            } catch {
              // ignorar error
            }
            router.replace("/login");
          },
        },
      ]);
      return true;
    };

    const sub = BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => sub.remove();
  }, [logout]);

  const displayName = user?.email?.split("@")[0] || "Usuario";
  const displayNameCap =
    displayName.charAt(0).toUpperCase() + displayName.slice(1);

  // alternar check de extra
  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const total = useMemo(() => {
    if (!currentPizza) return 0;
    const extrasSum = currentPizza.extras.reduce(
      (acc, e) => acc + (selectedExtras[e.id] ? e.price : 0),
      0
    );
    return currentPizza.price + extrasSum;
  }, [currentPizza, selectedExtras]);

  const openExtras = (pizza: Pizza) => {
    setCurrentPizza(pizza);
    setSelected(pizza.id);
    setSelectedExtras({}); // limpiar selección cada vez
    setExtrasVisible(true);
  };

  const confirmAdd = () => {
    if (!currentPizza) return;

    // construir array de extras seleccionadas y añadir al carrito
    const extrasIds = Object.keys(selectedExtras).filter((k) => selectedExtras[k]);
    const extras = currentPizza.extras.filter((e) => extrasIds.includes(e.id));

    addItem(currentPizza, extras);

    const extrasSeleccionados = extras.map((e) => e.name).join(", ");

    Alert.alert(
      "Agregado al pedido",
      `${currentPizza.name}\n` +
        (extrasSeleccionados ? `Extras: ${extrasSeleccionados}\n` : "Sin extras\n") +
        `Total: ${formatPrice(total || currentPizza.price)}`
    );

    setExtrasVisible(false);
    setAdded(currentPizza.id);
    setTimeout(() => setAdded(null), 1000);
  };

  return (
    <View style={styles.root}>
      <ImageBackground
        source={require("../assets/images/descargar.jpg")}
        style={styles.bg}
        blurRadius={Platform.OS === "web" ? 0 : 3}
      >
        <View style={styles.overlay} />
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>Pizzería Ricochet 🍕</Text>
            <Text style={styles.welcome}>
              ¡Bienvenido {displayNameCap}! ¿Qué vas a pedir hoy?
            </Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Salir</Text>
          </TouchableOpacity>
        </View>

        {totalItems > 0 && (
          <TouchableOpacity
            style={{
              marginHorizontal: 16,
              marginBottom: 8,
              padding: 10,
              borderRadius: 999,
              backgroundColor: "rgba(15,23,42,0.95)",
              borderWidth: 1,
              borderColor: "#22c55e",
              alignItems: "center",
            }}
            onPress={() =>
              Alert.alert(
                "Carrito",
                `Tienes ${totalItems} ítems por ${formatPrice(totalAmount)}`
              )
            }
          >
            <Text style={{ color: "#bbf7d0", fontWeight: "600" }}>
              🛒 {totalItems} en el carrito · Total {formatPrice(totalAmount)}
            </Text>
          </TouchableOpacity>
        )}

        <Animatable.View
          animation="fadeInDown"
          duration={1200}
          style={styles.hero}
        >
          <Text style={styles.heroTitle}>Sabor auténtico, horno perfecto 🔥</Text>
          <Text style={styles.heroText}>
            Masa fresca, tomates maduros y albahaca recién cortada.
          </Text>
        </Animatable.View>

        <ScrollView style={styles.content}>
          <Text style={styles.sectionTitle}>Menú del día</Text>
          <FlatList
            data={PIZZAS}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.card,
                  selected === item.id && {
                    borderColor: "#f97316",
                    borderWidth: 1.5,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.pizzaName}>{item.name}</Text>
                  <Text style={styles.pizzaDesc}>{item.description}</Text>
                  <Text style={styles.pizzaPrice}>
                    {formatPrice(item.price)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.orderBtn,
                    added === item.id && { backgroundColor: "#16a34a" },
                  ]}
                  onPress={() => openExtras(item)}
                >
                  <Text style={styles.orderText}>
                    {added === item.id ? "Agregado ✅" : "Ordenar"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          />

          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Tareas / Pedidos internos</Text>
          <Text style={styles.muted}>
            Lleva aquí el control de pedidos, compras, inventario y entregas.
          </Text>

          {/* Sección colapsable para crear tarea con foto + ubicación */}
          <Collapsible title="Registrar tarea con foto y ubicación">
            <NewTask />
          </Collapsible>

          {/* Sección colapsable para ver las tareas guardadas */}
          <Collapsible title={`Tareas guardadas (${todos.length})`}>
            {loading ? (
              <Text style={styles.muted}>Cargando tareas...</Text>
            ) : todos.length === 0 ? (
              <Text style={styles.muted}>Aún no has registrado tareas.</Text>
            ) : (
              todos.map((t) => <TaskItem key={t.id} task={t} />)
            )}

            {/* Import/Sync buttons removed per UX request (they were no-op in this build). */}
          </Collapsible>
        </ScrollView>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            © {new Date().getFullYear()} Pizzería Ricochet
          </Text>
          <Text style={styles.footerSub}>
            Delivery · Retiro en local · 09:00 - 23:00
          </Text>
        </View>
      </ImageBackground>

      {/* MODAL DE EXTRAS */}
      <Modal
        visible={extrasVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setExtrasVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {currentPizza && (
              <>
                <Text style={styles.modalTitle}>{currentPizza.name}</Text>
                <Text style={styles.modalDesc}>
                  {currentPizza.description}
                </Text>
                <Text style={styles.modalBase}>
                  Base: {formatPrice(currentPizza.price)}
                </Text>

                <Text style={styles.modalSection}>Extras</Text>
                {currentPizza.extras.length === 0 ? (
                  <Text style={styles.noExtras}>
                    Esta pizza no tiene extras disponibles.
                  </Text>
                ) : (
                  <FlatList
                    data={currentPizza.extras}
                    keyExtractor={(e) => e.id}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={styles.extraRow}
                        onPress={() => toggleExtra(item.id)}
                      >
                        <Text style={styles.extraName}>
                          {selectedExtras[item.id] ? "☑" : "☐"} {item.name}
                        </Text>
                        <Text style={styles.extraPrice}>
                          {formatPrice(item.price)}
                        </Text>
                      </TouchableOpacity>
                    )}
                  />
                )}

                <View style={styles.modalFooter}>
                  <Text style={styles.totalText}>
                    Total: {formatPrice(total || currentPizza.price)}
                  </Text>
                  <TouchableOpacity style={styles.addBtn} onPress={confirmAdd}>
                    <Text style={styles.addBtnText}>Agregar al pedido</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => setExtrasVisible(false)}
                  >
                    <Text style={styles.cancelText}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bg: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15,23,42,0.78)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 45,
    paddingBottom: 12,
    alignItems: "center",
  },
  brand: { color: "#fff", fontSize: 22, fontWeight: "700" },
  welcome: { color: "#cbd5f5" },
  logoutBtn: {
    backgroundColor: "#ef4444",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "600",
  },
  hero: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  heroTitle: {
    color: "#fbbf24",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 6,
  },
  heroText: {
    color: "#e2e8f0",
    fontSize: 14,
    lineHeight: 20,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    marginTop: 6,
    maxWidth: 900,
    alignSelf: "center",
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "rgba(15,23,42,0.85)",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 10,
    alignItems: "center",
  },
  pizzaName: { color: "#fff", fontSize: 16, fontWeight: "600" },
  pizzaDesc: { color: "#cbd5f5", fontSize: 13 },
  pizzaPrice: { color: "#f97316", fontWeight: "700", marginTop: 4 },
  orderBtn: {
    backgroundColor: "#f97316",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  orderText: { color: "#fff", fontWeight: "600" },
  muted: { color: "#94a3b8", marginBottom: 90 },
  footer: { alignItems: "center", paddingBottom: 14 },
  footerText: { color: "#e2e8f0", fontSize: 13 },
  footerSub: { color: "#94a3b8", fontSize: 12 },

  // modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#020617",
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
  },
  modalTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
  },
  modalDesc: {
    color: "#cbd5f5",
    marginTop: 4,
  },
  modalBase: {
    color: "#f97316",
    marginTop: 6,
    fontWeight: "700",
  },
  modalSection: {
    color: "#fff",
    marginTop: 12,
    marginBottom: 8,
    fontWeight: "700",
  },
  noExtras: { color: "#94a3b8" },
  extraRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  extraName: { color: "#e2e8f0" },
  extraPrice: { color: "#94a3b8" },
  modalFooter: {
    marginTop: 16,
    gap: 8,
  },
  totalText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 6,
  },
  addBtn: {
    backgroundColor: "#06b6d4",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  addBtnText: { color: "#031018", fontWeight: "700" },
  cancelBtn: {
    padding: 10,
    alignItems: "center",
  },
  cancelText: {
    color: "#e5e7eb",
  },
});
