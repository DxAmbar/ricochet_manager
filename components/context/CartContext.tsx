import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { ExtraOption, Pizza } from "../../constants/pizzas";
import { useNotification } from "./NotificationContext";

export type CartItem = {
  id: string; // pizza + extras
  pizzaId: string;
  name: string;
  basePrice: number;
  extras: ExtraOption[];
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  addItem: (pizza: Pizza, extras: ExtraOption[]) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | null>(null);
const STORAGE_KEY = "@ricochet_cart";

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const notifier = useNotification();

  // Cargar carrito guardado
  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) setItems(parsed as CartItem[]);
          } catch (e) {
            console.log("Cart parse error:", e);
          }
        }
      } catch (e) {
        console.log("Error loading cart", e);
      }
    };
    load();
  }, []);

  // Guardar cada vez que cambie
  useEffect(() => {
    const save = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      } catch (e) {
        console.log("Error saving cart", e);
      }
    };
    save();
  }, [items]);

  const addItem = useCallback((pizza: Pizza, extras: ExtraOption[]) => {
    const key = pizza.id + ":" + extras.map((e) => e.id).sort().join("-");

    setItems((prev) => {
      const existing = prev.find((i) => i.id === key);
      if (existing) {
        return prev.map((i) => (i.id === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: key,
          pizzaId: pizza.id,
          name: pizza.name,
          basePrice: pizza.price,
          extras,
          quantity: 1,
        },
      ];
    });
    try {
      notifier?.showMessage?.("Agregado al carrito", "success");
    } catch {}
  }, [notifier]);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    try {
      notifier?.showMessage?.("Artículo eliminado del carrito", "info");
    } catch {}
  }, [notifier]);

  const clearCart = useCallback(() => setItems([]), []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.id !== id);
      return prev.map((i) => (i.id === id ? { ...i, quantity } : i));
    });
    try {
      notifier?.showMessage?.("Cantidad actualizada", "info");
    } catch {}
  }, [notifier]);

  const totalItems = useMemo(() => items.reduce((acc, i) => acc + i.quantity, 0), [items]);

  const totalAmount = useMemo(
    () =>
      items.reduce((acc, i) => {
        const extrasTotal = i.extras.reduce((s, e) => s + e.price, 0);
        return acc + (i.basePrice + extrasTotal) * i.quantity;
      }, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, totalItems, totalAmount, addItem, removeItem, updateQuantity, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used dentro de CartProvider");
  return ctx;
};
