"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCheck, Kanban, List, Plus, Search, Trash2, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CATEGORIES, cn } from "@/lib/utils";
import TaskRow from "@/components/TaskRow";
import KanbanBoard from "@/components/KanbanBoard";

export default function TasksPage() {
  const { tasks, search, setSearch, openTaskModal, bulkComplete, bulkDelete } = useApp();
  const [view, setView] = useState("list");
  const [cat, setCat] = useState("All");
  const [picked, setPicked] = useState([]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => (cat === "All" || t.category === cat) && (!q || `${t.title} ${t.description}`.toLowerCase().includes(q)));
  }, [tasks, search, cat]);

  const selected = picked.filter((id) => visible.some((t) => t.id === id));
  const allSelected = visible.length > 0 && selected.length === visible.length;
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
          <p className="mt-1 text-sm text-muted">{visible.length} {visible.length === 1 ? "task" : "tasks"} shown</p>
        </div>
        <div className="inline-flex rounded-lg border bg-card p-1" role="tablist" aria-label="View">
          {[["list", "List", List], ["board", "Board", Kanban]].map(([v, label, Icon]) => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={cn("relative inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors", view === v ? "text-white" : "text-muted hover:text-ink")}>
              {view === v && <motion.span layoutId="view-pill" className="absolute inset-0 rounded-md bg-accent" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className="relative z-10 inline-flex items-center gap-1.5"><Icon className="h-4 w-4" /> {label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title or description" aria-label="Search tasks" className="input pl-9" />
        </div>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1">
          {["All", ...CATEGORIES].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={cn("shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors", cat === c ? "border-accent bg-accent/10 text-accent dark:text-indigo-300" : "bg-card text-muted hover:text-ink")}>{c}</button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {view === "list" && selected.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-accent/30 bg-accent/5 px-4 py-2.5">
              <span className="mr-auto text-sm font-medium">{selected.length} selected</span>
              <button onClick={() => { bulkComplete(selected); setPicked([]); }} className="btn btn-ghost py-1.5"><CheckCheck className="h-4 w-4" /> Mark completed</button>
              <button onClick={() => { bulkDelete(selected); setPicked([]); }} className="btn btn-danger py-1.5"><Trash2 className="h-4 w-4" /> Delete selected</button>
              <button onClick={() => setPicked([])} className="icon-btn h-8 w-8" aria-label="Clear selection"><X className="h-4 w-4" /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {visible.length === 0 ? (
        <div className="card flex flex-col items-center px-4 py-16 text-center">
          <p className="text-sm font-medium">No tasks found</p>
          <p className="mt-1 text-sm text-muted">Adjust your filters or add a new task.</p>
          <button onClick={() => openTaskModal()} className="btn btn-primary mt-5"><Plus className="h-4 w-4" /> New Task</button>
        </div>
      ) : view === "list" ? (
        <section className="card overflow-hidden">
          <div className="flex items-center gap-3 border-b px-4 py-2.5 text-xs text-muted">
            <input type="checkbox" checked={allSelected} onChange={() => setPicked(allSelected ? [] : visible.map((t) => t.id))} aria-label="Select all tasks" className="h-4 w-4 rounded accent-[#4F46E5]" />
            Select all
          </div>
          <ul className="divide-y">
            <AnimatePresence initial={false}>
              {visible.map((t) => <TaskRow key={t.id} task={t} selectable selected={selected.includes(t.id)} onSelect={toggle} />)}
            </AnimatePresence>
          </ul>
        </section>
      ) : (
        <KanbanBoard tasks={visible} />
      )}
    </div>
  );
}
