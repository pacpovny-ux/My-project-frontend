"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn, fmt, parseDate, todayStr } from "@/lib/utils";
import { PRIORITY_DOT } from "@/components/Badges";
import TaskRow from "@/components/TaskRow";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarPage() {
  const { tasks, openTaskModal } = useApp();
  const now = new Date();
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [selected, setSelected] = useState(null);
  const today = todayStr();

  const byDate = useMemo(() => {
    const map = {};
    tasks.forEach((t) => t.dueDate && (map[t.dueDate] ||= []).push(t));
    return map;
  }, [tasks]);

  const cells = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1).getDay();
    const days = new Date(cursor.y, cursor.m + 1, 0).getDate();
    return [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => fmt(new Date(cursor.y, cursor.m, i + 1)))];
  }, [cursor]);

  const shift = (n) => setCursor(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const title = new Date(cursor.y, cursor.m, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const dayTasks = selected ? byDate[selected] || [] : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
          <p className="mt-1 text-sm text-muted">Select a date to see what is due.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { setCursor({ y: now.getFullYear(), m: now.getMonth() }); }} className="btn btn-ghost">Today</button>
          <button onClick={() => shift(-1)} className="icon-btn border bg-card" aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
          <button onClick={() => shift(1)} className="icon-btn border bg-card" aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="border-b px-5 py-3.5 text-base font-semibold">{title}</div>
        <div className="grid grid-cols-7 border-b text-center text-xs font-medium text-muted">
          {WEEKDAYS.map((d) => <div key={d} className="py-2.5">{d}</div>)}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={title} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="grid grid-cols-7">
            {cells.map((d, i) => {
              if (!d) return <div key={`e${i}`} className="min-h-[4.25rem] border-b border-r bg-soft/30 sm:min-h-[6.5rem]" />;
              const list = byDate[d] || [];
              const isToday = d === today;
              return (
                <button
                  key={d}
                  onClick={() => setSelected(d)}
                  aria-label={`${parseDate(d).toDateString()}, ${list.length} tasks`}
                  className={cn("flex min-h-[4.25rem] flex-col items-start gap-1.5 border-b border-r p-1.5 text-left transition-colors hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/60 sm:min-h-[6.5rem] sm:p-2.5", selected === d && "bg-accent/5")}
                >
                  <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium sm:h-7 sm:w-7 sm:text-sm", isToday ? "bg-accent text-white" : "text-ink")}>{parseDate(d).getDate()}</span>
                  <span className="flex flex-wrap gap-1">
                    {list.slice(0, 4).map((t) => <span key={t.id} className={cn("h-2 w-2 rounded-full", PRIORITY_DOT[t.priority], t.status === "done" && "opacity-40")} />)}
                  </span>
                  {list.length > 0 && <span className="mt-auto hidden text-xs text-muted sm:block">{list.length} {list.length === 1 ? "task" : "tasks"}</span>}
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </section>

      <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
        {["high", "medium", "low"].map((p) => (
          <span key={p} className="inline-flex items-center gap-1.5 capitalize"><span className={cn("h-2 w-2 rounded-full", PRIORITY_DOT[p])} /> {p} priority</span>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <>
            <motion.div key="ov" className="fixed inset-0 z-40 bg-slate-900/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)} />
            <motion.aside key="dr" role="dialog" aria-label="Tasks for selected day" className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l bg-card shadow-pop" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.22 }}>
              <div className="flex items-center justify-between border-b px-5 py-4">
                <div>
                  <h2 className="text-base font-semibold">{parseDate(selected).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</h2>
                  <p className="text-xs text-muted">{dayTasks.length} {dayTasks.length === 1 ? "task" : "tasks"} due</p>
                </div>
                <button onClick={() => setSelected(null)} className="icon-btn" aria-label="Close"><X className="h-4 w-4" /></button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {dayTasks.length === 0 ? (
                  <p className="px-5 py-12 text-center text-sm text-muted">Nothing due on this day.</p>
                ) : (
                  <ul className="divide-y">
                    <AnimatePresence initial={false}>{dayTasks.map((t) => <TaskRow key={t.id} task={t} />)}</AnimatePresence>
                  </ul>
                )}
              </div>
              <div className="border-t p-4">
                <button onClick={() => openTaskModal(null, { dueDate: selected })} className="btn btn-primary w-full"><Plus className="h-4 w-4" /> Add task for this day</button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
