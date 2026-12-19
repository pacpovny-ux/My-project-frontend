"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, GripVertical, Pencil, Trash2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn, formatDue, isOverdue, STATUSES, STATUS_LABEL } from "@/lib/utils";
import { CategoryPill, PriorityBadge } from "./Badges";

const DOT = { todo: "bg-slate-400", "in-progress": "bg-amber-500", done: "bg-emerald-500" };

export default function KanbanBoard({ tasks }) {
  const { updateTask, deleteTask, openTaskModal } = useApp();
  const [over, setOver] = useState(null);

  const drop = (e, status) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    const t = tasks.find((x) => x.id === id);
    if (t && t.status !== status) updateTask(id, { status }, { silent: true });
    setOver(null);
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {STATUSES.map((status) => {
        const col = tasks.filter((t) => t.status === status);
        return (
          <div
            key={status}
            onDragOver={(e) => { e.preventDefault(); setOver(status); }}
            onDragLeave={() => setOver((o) => (o === status ? null : o))}
            onDrop={(e) => drop(e, status)}
            className={cn("rounded-xl border bg-soft/50 p-3 transition-colors", over === status && "border-accent bg-accent/5")}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span className={cn("h-2 w-2 rounded-full", DOT[status])} />
                {STATUS_LABEL[status]}
              </div>
              <span className="rounded-md bg-card px-2 py-0.5 text-xs text-muted ring-1 ring-inset ring-line">{col.length}</span>
            </div>
            <div className="min-h-[6rem] space-y-2.5">
              <AnimatePresence initial={false}>
                {col.map((t) => (
                  <motion.div key={t.id} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.18 }}>
                    <div
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData("text/plain", t.id)}
                      className="group cursor-grab rounded-lg border bg-card p-3 shadow-soft active:cursor-grabbing"
                    >
                      <div className="flex items-start gap-2">
                        <GripVertical className="mt-0.5 hidden h-4 w-4 shrink-0 text-muted/60 md:block" />
                        <p className={cn("flex-1 text-sm font-medium", t.status === "done" && "text-muted line-through")}>{t.title}</p>
                        <div className="flex gap-0.5 md:opacity-0 md:transition-opacity md:group-hover:opacity-100">
                          <button onClick={() => openTaskModal(t)} className="icon-btn h-7 w-7" aria-label={`Edit ${t.title}`}><Pencil className="h-3.5 w-3.5" /></button>
                          <button onClick={() => deleteTask(t.id)} className="icon-btn h-7 w-7 hover:!text-rose-500" aria-label={`Delete ${t.title}`}><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <CategoryPill category={t.category} />
                        <PriorityBadge priority={t.priority} />
                      </div>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className={cn("inline-flex items-center gap-1 text-xs", isOverdue(t) ? "font-medium text-rose-500" : "text-muted")}>
                          <Calendar className="h-3.5 w-3.5" /> {formatDue(t.dueDate)}
                        </span>
                        <select
                          aria-label={`Move ${t.title}`}
                          value={t.status}
                          onChange={(e) => updateTask(t.id, { status: e.target.value }, { silent: true })}
                          className="rounded-md border bg-card px-1.5 py-0.5 text-xs text-muted outline-none focus:border-accent"
                        >
                          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                        </select>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {col.length === 0 && <p className="rounded-lg border border-dashed py-6 text-center text-xs text-muted">Drop a task here</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
