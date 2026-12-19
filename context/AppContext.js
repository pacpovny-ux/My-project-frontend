"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { fmt, todayStr } from "@/lib/utils";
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

// ---- API <-> UI shape mapping ----
const toLocalDay = (iso) => (iso ? fmt(new Date(iso)) : null);
const fromApi = (t) => ({
  id: t.id,
  title: t.title,
  description: t.description || "",
  category: t.category,
  priority: t.priority,
  status: t.status === "in_progress" ? "in-progress" : t.status,
  dueDate: t.dueDate ? t.dueDate.slice(0, 10) : "",
  completedAt: toLocalDay(t.completedAt),
  createdAt: toLocalDay(t.createdAt),
});
const TASK_FIELDS = ["title", "description", "category", "priority", "status", "dueDate"];
const toApi = (patch) => {
  const out = {};
  for (const k of TASK_FIELDS) if (k in patch) out[k] = patch[k];
  if (out.status === "in-progress") out.status = "in_progress";
  if ("dueDate" in out) out.dueDate = out.dueDate || null;
  return out;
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
  const [tasksReady, setTasksReady] = useState(false);
  const [syncTick, setSyncTick] = useState(0);
  const tasksRef = useRef([]);
  tasksRef.current = tasks;
  const bump = useCallback(() => setSyncTick((n) => n + 1), []);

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
    localStorage.removeItem(K.tasks); // tasks now live in MongoDB
    setThemeState(localStorage.getItem(K.theme) || "system");
    setDensityState(localStorage.getItem(K.density) || "comfortable");
    setPrefsState(read(localStorage, K.prefs, { emailDigest: true, dueReminders: true }));
    refreshSession()
      .then((d) => applyServerUser(d.user))
      .catch(() => {})
      .finally(() => setReady(true));
  }, [applyServerUser]);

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

  // Load this user's tasks from the API whenever the signed-in user changes.
  useEffect(() => {
    if (!ready) return;
    if (!user) {
      setTasks([]);
      setTasksReady(false);
      return;
    }
    let cancelled = false;
    setTasksReady(false);
    (async () => {
      try {
        const all = [];
        for (let page = 1; ; page++) {
          const d = await request(`/tasks?limit=500&page=${page}`);
          all.push(...d.tasks);
          if (all.length >= d.pagination.total || d.tasks.length === 0) break;
        }
        if (!cancelled) setTasks(all.map(fromApi));
      } catch (err) {
        if (!cancelled) toast(err.message || "Could not load tasks", "error");
      } finally {
        if (!cancelled) {
          setTasksReady(true);
          bump();
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, user?.id, toast, bump]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tasks (saved through the API; the UI updates first and rolls back on failure)
  const addTask = useCallback(
    async (data) => {
      try {
        const d = await request("/tasks", { method: "POST", body: toApi(data) });
        setTasks((t) => [fromApi(d.task), ...t]);
        toast("Task created");
        bump();
        return true;
      } catch (err) {
        toast(err.message, "error");
        return false;
      }
    },
    [toast, bump]
  );
  const updateTask = useCallback(
    async (id, patch, opts = {}) => {
      const prev = tasksRef.current.find((x) => x.id === id);
      setTasks((t) => t.map((x) => (x.id === id ? applyPatch(x, patch) : x)));
      try {
        const d = await request(`/tasks/${id}`, { method: "PATCH", body: toApi(patch) });
        setTasks((t) => t.map((x) => (x.id === id ? fromApi(d.task) : x)));
        if (!opts.silent) toast("Task updated");
        bump();
        return true;
      } catch (err) {
        if (prev) setTasks((t) => t.map((x) => (x.id === id ? prev : x)));
        toast(err.message, "error");
        return false;
      }
    },
    [toast, bump]
  );
  const toggleTask = useCallback(
    async (id) => {
      const cur = tasksRef.current.find((x) => x.id === id);
      if (!cur) return;
      const nowDone = cur.status !== "done";
      if (await updateTask(id, { status: nowDone ? "done" : "todo" }, { silent: true })) {
        toast(nowDone ? "Task completed" : "Task reopened");
      }
    },
    [updateTask, toast]
  );
  const deleteTask = useCallback(
    async (id) => {
      const prev = tasksRef.current.find((x) => x.id === id);
      setTasks((t) => t.filter((x) => x.id !== id));
      try {
        await request(`/tasks/${id}`, { method: "DELETE" });
        toast("Task deleted", "error");
        bump();
      } catch (err) {
        if (prev) setTasks((t) => [prev, ...t]);
        toast(err.message, "error");
      }
    },
    [toast, bump]
  );
  const runBulk = useCallback(
    async (action, ids) => {
      try {
        for (let i = 0; i < ids.length; i += 200) {
          await request("/tasks/bulk", { method: "PATCH", body: { action, ids: ids.slice(i, i + 200) } });
        }
        return true;
      } catch (err) {
        toast(err.message, "error");
        return false;
      }
    },
    [toast]
  );
  const bulkComplete = useCallback(
    async (ids) => {
      if (!(await runBulk("complete", ids))) return;
      setTasks((t) => t.map((x) => (ids.includes(x.id) ? applyPatch(x, { status: "done" }) : x)));
      toast(`${ids.length} ${ids.length === 1 ? "task" : "tasks"} marked as completed`);
      bump();
    },
    [runBulk, toast, bump]
  );
  const bulkDelete = useCallback(
    async (ids) => {
      if (!(await runBulk("delete", ids))) return;
      setTasks((t) => t.filter((x) => !ids.includes(x.id)));
      toast(`${ids.length} ${ids.length === 1 ? "task" : "tasks"} deleted`, "error");
      bump();
    },
    [runBulk, toast, bump]
  );

  const openTaskModal = useCallback((task = null, defaults = {}) => setModal({ task, defaults }), []);
  const closeModal = useCallback(() => setModal(null), []);

  const value = useMemo(
    () => ({
      ready, tasks, tasksReady, syncTick, user, theme, resolvedTheme, density, prefs, toasts, modal, search,
      setSearch, setTheme, setDensity, setPrefs, login, register, googleLogin, updateUser, logout,
      addTask, updateTask, toggleTask, deleteTask, bulkComplete, bulkDelete,
      openTaskModal, closeModal, toast, dismissToast,
    }),
    [ready, tasks, tasksReady, syncTick, user, theme, resolvedTheme, density, prefs, toasts, modal, search,
     setTheme, setDensity, setPrefs, login, register, googleLogin, updateUser, logout, addTask, updateTask,
     toggleTask, deleteTask, bulkComplete, bulkDelete, openTaskModal, closeModal, toast, dismissToast]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
