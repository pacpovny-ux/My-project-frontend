export const cn = (...c) => c.filter(Boolean).join(" ");

export const CATEGORIES = ["Work", "Personal", "Study"];
export const PRIORITIES = ["high", "medium", "low"];
export const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
export const STATUSES = ["todo", "in-progress", "done"];
export const STATUS_LABEL = { todo: "To Do", "in-progress": "In Progress", done: "Done" };

export const fmt = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const todayStr = () => fmt(new Date());
export const addDays = (n, base = new Date()) => {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return fmt(d);
};
export const parseDate = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const isOverdue = (t) => t.status !== "done" && !!t.dueDate && t.dueDate < todayStr();
export const formatDue = (s) => {
  if (!s) return "No date";
  if (s === todayStr()) return "Today";
  if (s === addDays(1)) return "Tomorrow";
  if (s === addDays(-1)) return "Yesterday";
  return parseDate(s).toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

export const initials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "U";
export const nameFromEmail = (email = "") =>
  email.split("@")[0].split(/[._-]+/).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join(" ") || "Guest";
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function passwordStrength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  const labels = ["Too weak", "Weak", "Fair", "Good", "Strong"];
  const colors = ["bg-slate-300", "bg-rose-500", "bg-amber-500", "bg-lime-500", "bg-emerald-500"];
  return { score: pw ? Math.max(s, 1) : 0, label: pw ? labels[Math.max(s, 1)] : "", color: colors[pw ? Math.max(s, 1) : 0] };
}
