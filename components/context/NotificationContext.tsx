import React, { createContext, ReactNode, useCallback, useContext, useState } from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Message = { id: string; text: string; type?: "info" | "success" | "error" };

type NotificationContextType = {
  showMessage: (text: string, type?: Message["type"]) => void;
};

const NotificationContext = createContext<NotificationContextType | null>(null);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [messages, setMessages] = useState<Message[]>([]);

  const remove = useCallback((id: string) => {
    setMessages((m) => m.filter((x) => x.id !== id));
  }, []);

  const showMessage = useCallback((text: string, type: Message["type"] = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const msg: Message = { id, text, type };
    setMessages((m) => [msg, ...m]);
    // auto dismiss
    setTimeout(() => remove(id), 4000);
  }, [remove]);

  return (
    <NotificationContext.Provider value={{ showMessage }}>
      {children}

      {/* simple toast container */}
      <View pointerEvents="box-none" style={styles.container}>
        {messages.map((m) => (
          <View key={m.id} style={[styles.toast, m.type === "error" ? styles.err : m.type === "success" ? styles.ok : null]}>
            <Text style={styles.txt}>{m.text}</Text>
            <TouchableOpacity onPress={() => remove(m.id)} style={styles.close}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotification must be used inside NotificationProvider");
  return ctx;
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: Platform.OS === "web" ? 10 : 40,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 9999,
  },
  toast: {
    backgroundColor: "rgba(0,0,0,0.72)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginVertical: 6,
    flexDirection: "row",
    alignItems: "center",
  },
  txt: { color: "#fff" },
  close: { marginLeft: 8, padding: 4 },
  closeTxt: { color: "#fff", opacity: 0.8 },
  err: { backgroundColor: "#7f1d1d" },
  ok: { backgroundColor: "#064e3b" },
});
