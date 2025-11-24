import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";

export type Task = {
  id: string;
  title: string;
  notes?: string;
  imageUri?: string | null;
  location?: { latitude: number; longitude: number } | null;
  address?: string | null;
  completed?: boolean;
  createdAt: number;
};

type TodosContextType = {
  todos: Task[];
  loading: boolean;
  addTask: (t: Omit<Task, "id" | "createdAt">) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;
  updateTask: (id: string, patch: Partial<Omit<Task, "id">>) => Promise<void>;
  importFromAPI: (url: string) => Promise<void>;
  syncToAPI: (url: string) => Promise<void>;
  resetAll: () => Promise<void>;
};

const TodosContext = createContext<TodosContextType | null>(null);

const TODOS_KEY = "@app_todos";

export const TodosProvider = ({ children }: { children: ReactNode }) => {
  const [todos, setTodos] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Load tasks
  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(TODOS_KEY);
        if (raw) setTodos(JSON.parse(raw));
      } catch (e) {
        console.log("Error loading todos", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Persist
  const persist = async (list: Task[]) => {
    setTodos(list);
    try {
      await AsyncStorage.setItem(TODOS_KEY, JSON.stringify(list));
    } catch (e) {
      console.log("Persist error", e);
    }
  };

  // Add Task
  const addTask = async (t: Omit<Task, "id" | "createdAt">) => {
    const task: Task = {
      ...t,
      // ID simple sin crypto
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      createdAt: Date.now(),
    };
    await persist([task, ...todos]);
  };

  // Remove task
  const removeTask = async (id: string) => {
    await persist(todos.filter((x) => x.id !== id));
  };

  // Toggle complete
  const toggleComplete = async (id: string) => {
    const updated = todos.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    await persist(updated);
  };

  // Update task (partial)
  const updateTask = async (id: string, patch: Partial<Omit<Task, "id">>) => {
    const list = todos.map((t) => (t.id === id ? { ...t, ...patch } : t));
    await persist(list);
  };

  // Import from API
  const importFromAPI = async (url: string) => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("API error");

      const data = await res.json();

      const imported: Task[] = (Array.isArray(data) ? data : [data]).map(
        (d: any) => ({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          title: d.title || d.name || "Sin título",
          notes: d.body || d.notes || undefined,
          imageUri: null,
          location: null,
          address: null,
          completed: !!d.completed,
          createdAt: Date.now(),
        })
      );

      await persist([...imported, ...todos]);
    } catch (e) {
      console.log("Import error", e);
      throw e;
    }
  };

  // Sync to API
  const syncToAPI = async (url: string) => {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(todos),
      });

      if (!res.ok) throw new Error("Sync failed");
    } catch (e) {
      console.log("Sync error", e);
      throw e;
    }
  };

  // Reset everything
  const resetAll = async () => {
    await persist([]);
    await AsyncStorage.removeItem(TODOS_KEY);
  };

  return (
    <TodosContext.Provider
      value={{
        todos,
        loading,
        addTask,
        removeTask,
        toggleComplete,
        updateTask,
        importFromAPI,
        syncToAPI,
        resetAll,
      }}
    >
      {children}
    </TodosContext.Provider>
  );
};

export const useTodos = () => {
  const ctx = useContext(TodosContext);
  if (!ctx) throw new Error("useTodos must be used inside TodosProvider");
  return ctx;
};
