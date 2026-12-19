import { Flag } from "lucide-react";
import { cn } from "@/lib/utils";

const P = {
  high: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20",
  medium: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
  low: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
};
export const PRIORITY_DOT = { high: "bg-rose-500", medium: "bg-amber-500", low: "bg-emerald-500" };

export function PriorityBadge({ priority }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset", P[priority])}>
      <Flag className="h-3 w-3" /> {priority}
    </span>
  );
}

const C = {
  Work: "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300",
  Personal: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  Study: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300",
};
export function CategoryPill({ category }) {
  return (
    <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-medium", C[category] || "bg-soft text-muted")}>
      {category}
    </span>
  );
}
