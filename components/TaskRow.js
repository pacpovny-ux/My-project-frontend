"use client";
import { motion } from "framer-motion";
import { Calendar, Pencil, Trash2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn, formatDue, isOverdue } from "@/lib/utils";
import AnimatedCheck from "./AnimatedCheck";
import { CategoryPill, PriorityBadge } from "./Badges";

export default function TaskRow({ task, selectable = false, selected = false, onSelect }) {
  const { toggleTask, deleteTask, openTaskModal } = useApp();
  const done = task.status === "done";
  const overdue = isOverdue(task);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.2 }}
      className={cn("row-pad group flex items-start gap-3 px-4 transition-colors hover:bg-soft/60 sm:items-center", selected && "bg-accent/5")}
    >
      {selectable && (
        <input type="checkbox" checked={selected} onChange={() => onSelect(task.id)} aria-label={`Select ${task.title}`} className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#4F46E5] sm:mt-0" />
      )}
      <div className="mt-0.5 sm:mt-0">
        <AnimatedCheck checked={done} onChange={() => toggleTask(task.id)} label={done ? `Reopen ${task.title}` : `Complete ${task.title}`} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0 flex-1">
          <p className={cn("truncate text-sm font-medium transition-colors", done && "text-muted line-through")}>{task.title}</p>
          {task.description && <p className="mt-0.5 truncate text-xs text-muted">{task.description}</p>}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-0 sm:shrink-0">
          <CategoryPill category={task.category} />
          <PriorityBadge priority={task.priority} />
          <span className={cn("inline-flex min-w-[4.5rem] items-center gap-1 text-xs", overdue ? "font-medium text-rose-500" : "text-muted")}>
            <Calendar className="h-3.5 w-3.5" /> {formatDue(task.dueDate)}
          </span>
        </div>
      </div>
      <div className="flex shrink-0 gap-0.5 sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <button onClick={() => openTaskModal(task)} className="icon-btn h-8 w-8" aria-label={`Edit ${task.title}`}><Pencil className="h-4 w-4" /></button>
        <button onClick={() => deleteTask(task.id)} className="icon-btn h-8 w-8 hover:!text-rose-500" aria-label={`Delete ${task.title}`}><Trash2 className="h-4 w-4" /></button>
      </div>
    </motion.li>
  );
}
