
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { useNotification } from "./NotificationContext";

type User = {
  email: string;
};

type StoredUser = {
  email: string;
  password: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  resetAll: () => Promise<void>;
  changePassword: (email: string, newPass: string) => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | null>(null);

const USERS_KEY = "@app_users";
const CURRENT_USER_KEY = "@app_current_user";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<StoredUser[]>([]);
  const [loading, setLoading] = useState(true);
  const notifier = useNotification();

  const changePassword = async (email: string, newPass: string) => {
    const normEmail = email.trim().toLowerCase();
    const normPass = newPass.trim();

    const idx = users.findIndex((u) => u.email === normEmail);
    if (idx === -1) {
      return false;
    }

    const updated = [...users];
    updated[idx] = { ...updated[idx], password: normPass };

    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updated));
    setUsers(updated);

    if (user && user.email === normEmail) {
      await persistCurrentUser(normEmail);
    }

    // show success notification if available
    try {
      notifier?.showMessage?.("Contraseña cambiada correctamente", "success");
    } catch {}

    return true;
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const savedUsers = await AsyncStorage.getItem(USERS_KEY);
        const savedCurrent = await AsyncStorage.getItem(CURRENT_USER_KEY);

        if (savedUsers) {
          setUsers(JSON.parse(savedUsers));
        }
        if (savedCurrent) {
          const parsed = JSON.parse(savedCurrent);
          setUser({ email: parsed.email });
        }
      } catch (err) {
        console.log("Error cargando datos:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const persistUsers = async (newUsers: StoredUser[]) => {
    setUsers(newUsers);
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(newUsers));
  };

  const persistCurrentUser = async (email: string | null) => {
    if (email) {
      await AsyncStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify({ email })
      );
    } else {
      await AsyncStorage.removeItem(CURRENT_USER_KEY);
    }
  };

  const login = async (email: string, password: string) => {
    const normEmail = email.trim().toLowerCase();
    const normPass = password.trim();


    const found = users.find(
      (u) => u.email === normEmail && u.password === normPass
    );

    if (!found) {
      try {
        notifier?.showMessage?.("Credenciales inválidas", "error");
      } catch {}
      return false;
    }

    setUser({ email: found.email });
    await persistCurrentUser(found.email);
    try {
      notifier?.showMessage?.("Bienvenido", "success");
    } catch {}
    return true;
  };

  const register = async (email: string, password: string) => {
    const normEmail = email.trim().toLowerCase();
    const normPass = password.trim();

    const exists = users.find((u) => u.email === normEmail);
    if (exists) {
      try {
        notifier?.showMessage?.("El usuario ya existe", "error");
      } catch {}
      return false;
    }

    const newUser: StoredUser = { email: normEmail, password: normPass };
    const newList = [...users, newUser];
    await persistUsers(newList);

    setUser({ email: normEmail });
    await persistCurrentUser(normEmail);
    try {
      notifier?.showMessage?.("Registro exitoso", "success");
    } catch {}
    return true;
  };

  const logout = async () => {
    setUser(null);
    await persistCurrentUser(null);
    try {
      notifier?.showMessage?.("Has cerrado sesión", "info");
    } catch {}
  };

  const resetAll = async () => {
    await AsyncStorage.removeItem(USERS_KEY);
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
    setUsers([]);
    setUser(null);
    try {
      notifier?.showMessage?.("Datos reseteados", "info");
    } catch {}
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, resetAll, changePassword }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
};