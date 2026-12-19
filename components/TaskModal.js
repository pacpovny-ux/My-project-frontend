"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CATEGORIES, PRIORITIES, STATUSES, STATUS_LABEL, todayStr } from "@/lib/utils";

function ModalInner({ task, defaults, onClose }) {
  const { addTask, updateTask } = useApp();
  const [form, setForm] = useState(() => ({
    title: task?.title ?? "",
    description: task?.description ?? "",
    category: task?.category ?? "Work",
    priority: task?.priority ?? "medium",
    status: task?.status ?? "todo",
    dueDate: task ? task.dueDate ?? "" : todayStr(),
    ...(task ? {} : defaults),
  }));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Give the task a title.");
    const data = { ...form, title: form.title.trim(), description: form.description.trim() };
    setSaving(true);
    const ok = task ? await updateTask(task.id, data) : await addTask(data);
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
      <motion.form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={task ? "Edit task" : "New task"}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border bg-card shadow-pop sm:max-w-lg sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-base font-semibold">{task ? "Edit task" : "New task"}</h2>
          <button type="button" onClick={onClose} className="icon-btn -mr-2" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        <div className="space-y-4 px-5 py-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="t-title">Title</label>
            <input id="t-title" autoFocus className="input" placeholder="What needs to be done?" value={form.title} onChange={(e) => { set("title")(e); setError(""); }} />
            {error && <p className="mt-1.5 text-xs text-rose-500">{error}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="t-desc">Description</label>
            <textarea id="t-desc" rows={3} className="input resize-none" placeholder="Add context, links or next steps" value={form.description} onChange={set("description")} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="t-cat">Category</label>
              <select id="t-cat" className="input" value={form.category} onChange={set("category")}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="t-pri">Priority</label>
              <select id="t-pri" className="input capitalize" value={form.priority} onChange={set("priority")}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="t-status">Status</label>
              <select id="t-status" className="input" value={form.status} onChange={set("status")}>
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="t-due">Due date</label>
              <input id="t-due" type="date" className="input" value={form.dueDate} onChange={set("dueDate")} />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t px-5 py-4">
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button type="submit" disabled={saving} className="btn btn-primary">{task ? "Save changes" : "Create task"}</button>
        </div>
      </motion.form>
    </motion.div>
  );
}

export default function TaskModal() {
  const { modal, closeModal } = useApp();
  return (
    <AnimatePresence>
      {modal && <ModalInner key={modal.task?.id || "new"} task={modal.task} defaults={modal.defaults} onClose={closeModal} />}
    </AnimatePresence>
  );
}
