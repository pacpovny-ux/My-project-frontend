"use client";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowDownUp, CheckCircle2, ClipboardList, Loader, Plus, TrendingUp } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { request } from "@/lib/api";
import { addDays, cn, parseDate, PRIORITY_ORDER, todayStr } from "@/lib/utils";
import TaskRow from "@/components/TaskRow";

const FILTERS = ["All", "Today", "Upcoming", "High Priority", "Completed"];
const WEEKLY_GOAL = 10;

const TONE = {
  neutral: "bg-soft text-muted",
  good: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  info: "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300",
  bad: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
};

function StatCard({ icon: Icon, label, value, trend, tone, i }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card kpi p-5">
      <div className="flex items-center justify-between">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent dark:text-indigo-300"><Icon className="h-[18px] w-[18px]" /></span>
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", TONE[tone])}>{trend}</span>
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-0.5 text-sm text-muted">{label}</p>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { tasks, user, search, openTaskModal, syncTick } = useApp();
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("dueDate");
  const today = todayStr();
  const [server, setServer] = useState(null);

  // KPI numbers and the weekly chart come from the API; local values show until they arrive.
  useEffect(() => {
    let cancelled = false;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    request(`/tasks/stats?tz=${encodeURIComponent(tz)}`)
      .then((d) => !cancelled && setServer(d))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [syncTick]);

  const stats = useMemo(() => {
    const open = tasks.filter((t) => t.status !== "done").length;
    const local = {
      total: tasks.length,
      open,
      doneToday: tasks.filter((t) => t.completedAt === today).length,
      inProgress: tasks.filter((t) => t.status === "in-progress").length,
      overdue: tasks.filter((t) => t.status !== "done" && t.dueDate && t.dueDate < today).length,
    };
    if (!server) return local;
    return { ...local, total: server.total, doneToday: server.completedToday, inProgress: server.inProgress, overdue: server.overdue };
  }, [tasks, today, server]);

  const week = useMemo(() => {
    const data = server
      ? server.weekly.map((w) => ({ d: w.date, label: parseDate(w.date).toLocaleDateString(undefined, { weekday: "short" }), n: w.count }))
      : Array.from({ length: 7 }, (_, i) => addDays(i - 6)).map((d) => ({
          d,
          label: parseDate(d).toLocaleDateString(undefined, { weekday: "short" }),
          n: tasks.filter((t) => t.completedAt === d).length,
        }));
    const total = data.reduce((sum, x) => sum + x.n, 0);
    return { data, total, max: Math.max(1, ...data.map((x) => x.n)) };
  }, [tasks, server]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (q && !`${t.title} ${t.description}`.toLowerCase().includes(q)) return false;
      if (filter === "Today") return t.dueDate === today;
      if (filter === "Upcoming") return t.status !== "done" && t.dueDate > today;
      if (filter === "High Priority") return t.priority === "high" && t.status !== "done";
      if (filter === "Completed") return t.status === "done";
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === "priority") return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      return (a.dueDate || "9999").localeCompare(b.dueDate || "9999");
    });
  }, [tasks, filter, sort, search, today]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = user?.name?.split(" ")[0] || "there";
  const pct = Math.min(100, Math.round((week.total / WEEKLY_GOAL) * 100));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{greeting}, {first}</h1>
        <p className="mt-1 text-sm text-muted">
          {stats.open === 0 ? "Everything is done. Nice work." : `You have ${stats.open} open ${stats.open === 1 ? "task" : "tasks"}${stats.overdue ? `, ${stats.overdue} overdue` : ""}.`}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard i={0} icon={ClipboardList} label="Total tasks" value={stats.total} trend={`${stats.open} open`} tone="neutral" />
        <StatCard i={1} icon={CheckCircle2} label="Completed today" value={stats.doneToday} trend={stats.doneToday ? `+${stats.doneToday} today` : "None yet"} tone={stats.doneToday ? "good" : "neutral"} />
        <StatCard i={2} icon={Loader} label="In progress" value={stats.inProgress} trend="Active" tone="info" />
        <StatCard i={3} icon={AlertTriangle} label="Overdue" value={stats.overdue} trend={stats.overdue ? "Needs attention" : "All clear"} tone={stats.overdue ? "bad" : "good"} />
      </div>

      <section className="card p-5" aria-label="Weekly productivity">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Weekly productivity</h2>
            <p className="mt-0.5 text-sm text-muted">{week.total} of {WEEKLY_GOAL} tasks completed in the last 7 days</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"><TrendingUp className="h-3.5 w-3.5" /> {pct}% of goal</span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-soft">
          <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.7, ease: "easeOut" }} />
        </div>
        <div className="mt-6 flex h-28 items-end gap-2 sm:gap-4">
          {week.data.map((x, i) => (
            <div key={x.d} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="text-xs text-muted">{x.n || ""}</span>
              <motion.div
                className={cn("w-full max-w-[44px] rounded-md", x.d === today ? "bg-accent" : "bg-accent/30")}
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(6, (x.n / week.max) * 72)}%` }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
              />
              <span className={cn("text-xs", x.d === today ? "font-medium text-ink" : "text-muted")}>{x.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card overflow-hidden" aria-label="Tasks">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:pb-0">
            {FILTERS.map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={cn("shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60", filter === f ? "bg-accent text-white" : "text-muted hover:bg-soft hover:text-ink")}>
                {f}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm text-muted">
            <ArrowDownUp className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input w-auto py-1.5">
              <option value="dueDate">Due date</option>
              <option value="priority">Priority</option>
            </select>
          </label>
        </div>

        {visible.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-soft text-muted"><CheckCircle2 className="h-6 w-6" /></span>
            <p className="mt-4 text-sm font-medium">{search ? "No tasks match your search" : "No tasks here yet"}</p>
            <p className="mt-1 text-sm text-muted">{search ? "Try a different keyword or clear the search." : "Create a task to start filling this list."}</p>
            <button onClick={() => openTaskModal()} className="btn btn-primary mt-5"><Plus className="h-4 w-4" /> New Task</button>
          </div>
        ) : (
          <ul className="divide-y">
            <AnimatePresence initial={false}>
              {visible.map((t) => <TaskRow key={t.id} task={t} />)}
            </AnimatePresence>
          </ul>
        )}
      </section>
    </div>
  );
}
