"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { todayStr } from "@/lib/utils";
import { api, clearSession, hasSession, refreshSession, request } from "@/lib/api";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const K = {
  tasks: "taskflow:tasks",
  theme: "taskflow:theme",
  density: "taskflow:density",
  prefs: "taskflow:prefs",
};
const read = (store, key, fallback) => {
  try {
    const v = store.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const applyPatch = (t, patch) => {
  const next = { ...t, ...patch };
  if (patch.status && patch.status !== t.status) {
    next.completedAt = patch.status === "done" ? todayStr() : null;
  }
  return next;
};

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [theme, setThemeState] = useState("system");
  const [resolvedTheme, setResolvedTheme] = useState("light");
  const [density, setDensityState] = useState("comfortable");
  const [prefs, setPrefsState] = useState({ emailDigest: true, dueReminders: true });
  const [toasts, setToasts] = useState([]);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");

  // Apply the profile (and saved preferences) returned by the server.
  const applyServerUser = useCallback((u) => {
    setUser(u);
    const p = u?.preferences;
    if (!p) return;
    setThemeState(p.theme);
    localStorage.setItem(K.theme, p.theme);
    const dens = p.compactMode ? "compact" : "comfortable";
    setDensityState(dens);
    localStorage.setItem(K.density, dens);
    setPrefsState((prev) => {
      const next = { ...prev, emailDigest: p.emailNotifications };
      localStorage.setItem(K.prefs, JSON.stringify(next));
      return next;
    });
  }, []);

  // Hydrate from localStorage, then restore the session from the refresh cookie.
  useEffect(() => {
    setTasks(read(localStorage, K.tasks, null) ?? []);
    setThemeState(localStorage.getItem(K.theme) || "system");
    setDensityState(localStorage.getItem(K.density) || "comfortable");
    setPrefsState(read(localStorage, K.prefs, { emailDigest: true, dueReminders: true }));
    refreshSession()
      .then((d) => applyServerUser(d.user))
      .catch(() => {})
      .finally(() => setReady(true));
  }, [applyServerUser]);

  useEffect(() => {
    if (ready) localStorage.setItem(K.tasks, JSON.stringify(tasks));
  }, [tasks, ready]);

  useEffect(() => {
    if (!ready) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && mq.matches);
      document.documentElement.classList.toggle("dark", dark);
      setResolvedTheme(dark ? "dark" : "light");
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme, ready]);

  useEffect(() => {
    if (ready) document.documentElement.dataset.density = density;
  }, [density, ready]);

  const toast = useCallback((message, type = "success") => {
    const id = uid();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const pushPrefs = useCallback((preferences) => {
    if (hasSession()) request("/auth/profile", { method: "PATCH", body: { preferences } }).catch(() => {});
  }, []);
  const setTheme = useCallback((v) => {
    setThemeState(v);
    localStorage.setItem(K.theme, v);
    pushPrefs({ theme: v });
  }, [pushPrefs]);
  const setDensity = useCallback((v) => {
    setDensityState(v);
    localStorage.setItem(K.density, v);
    pushPrefs({ compactMode: v === "compact" });
  }, [pushPrefs]);
  const setPrefs = useCallback((patch) => {
    if ("emailDigest" in patch) pushPrefs({ emailNotifications: patch.emailDigest });
    setPrefsState((p) => {
      const next = { ...p, ...patch };
      localStorage.setItem(K.prefs, JSON.stringify(next));
      return next;
    });
  }, [pushPrefs]);

  // Auth (backed by the API)
  const login = useCallback(async (email, password) => {
    const d = await api.login(email, password);
    applyServerUser(d.user);
  }, [applyServerUser]);
  const register = useCallback(async (name, email, password) => {
    const d = await api.register(name, email, password);
    applyServerUser(d.user);
  }, [applyServerUser]);
  const googleLogin = useCallback(async (credential) => {
    const d = await api.google(credential);
    applyServerUser(d.user);
  }, [applyServerUser]);
  const updateUser = useCallback(async (patch) => {
    const d = await api.updateProfile(patch);
    setUser(d.user);
  }, []);
  const logout = useCallback(async () => {
    setUser(null);
    try {
      await api.logout();
    } catch {
      clearSession();
    }
  }, []);

  // Tasks
  const addTask = useCallback(
    (data) => {
      const task = applyPatch(
        { id: uid(), createdAt: todayStr(), completedAt: null, status: "todo", ...data },
        {}
      );
      if (task.status === "done") task.completedAt = todayStr();
      setTasks((t) => [task, ...t]);
      toast("Task created");
    },
    [toast]
  );
  const updateTask = useCallback(
    (id, patch, opts = {}) => {
      setTasks((t) => t.map((x) => (x.id === id ? applyPatch(x, patch) : x)));
      if (!opts.silent) toast("Task updated");
    },
    [toast]
  );
  const toggleTask = useCallback(
    (id) => {
      let nowDone = false;
      setTasks((t) =>
        t.map((x) => {
          if (x.id !== id) return x;
          nowDone = x.status !== "done";
          return applyPatch(x, { status: nowDone ? "done" : "todo" });
        })
      );
      toast(nowDone ? "Task completed" : "Task reopened");
    },
    [toast]
  );
  const deleteTask = useCallback(
    (id) => {
      setTasks((t) => t.filter((x) => x.id !== id));
      toast("Task deleted", "error");
    },
    [toast]
  );
  const bulkComplete = useCallback(
    (ids) => {
      setTasks((t) => t.map((x) => (ids.includes(x.id) ? applyPatch(x, { status: "done" }) : x)));
      toast(`${ids.length} ${ids.length === 1 ? "task" : "tasks"} marked as completed`);
    },
    [toast]
  );
  const bulkDelete = useCallback(
    (ids) => {
      setTasks((t) => t.filter((x) => !ids.includes(x.id)));
      toast(`${ids.length} ${ids.length === 1 ? "task" : "tasks"} deleted`, "error");
    },
    [toast]
  );

  const openTaskModal = useCallback((task = null, defaults = {}) => setModal({ task, defaults }), []);
  const closeModal = useCallback(() => setModal(null), []);

  const value = useMemo(
    () => ({
      ready, tasks, user, theme, resolvedTheme, density, prefs, toasts, modal, search,
      setSearch, setTheme, setDensity, setPrefs, login, register, googleLogin, updateUser, logout,
      addTask, updateTask, toggleTask, deleteTask, bulkComplete, bulkDelete,
      openTaskModal, closeModal, toast, dismissToast,
    }),
    [ready, tasks, user, theme, resolvedTheme, density, prefs, toasts, modal, search,
     setTheme, setDensity, setPrefs, login, register, googleLogin, updateUser, logout, addTask, updateTask,
     toggleTask, deleteTask, bulkComplete, bulkDelete, openTaskModal, closeModal, toast, dismissToast]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
