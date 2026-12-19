import { addDays, todayStr } from "@/lib/utils";

// Dates are relative to today so the dashboard always looks alive.
export function mockTasks() {
  const today = todayStr();
  const base = (id, title, description, category, priority, status, due, completedAt = null, created = -6) => ({
    id: `seed-${id}`,
    title,
    description,
    category,
    priority,
    status,
    dueDate: due,
    completedAt,
    createdAt: addDays(created),
  });
  return [
    base(1, "Finalize Q1 product roadmap", "Align priorities with design and engineering leads before Friday review.", "Work", "high", "in-progress", addDays(1)),
    base(2, "Review pull requests for onboarding flow", "Three open PRs waiting on feedback.", "Work", "medium", "todo", today),
    base(3, "Prepare client presentation deck", "Include usage metrics and the migration timeline.", "Work", "high", "todo", addDays(-1)),
    base(4, "Write weekly team sync notes", "Share decisions and owners in the team channel.", "Work", "low", "done", today, today),
    base(5, "Book dentist appointment", "Check availability for next week, mornings preferred.", "Personal", "medium", "todo", addDays(3)),
    base(6, "Grocery run and meal prep", "Stock up for the week and prep lunches.", "Personal", "low", "done", today, today),
    base(7, "Renew gym membership", "Annual plan ends this month.", "Personal", "low", "done", addDays(-3), addDays(-3), -10),
    base(8, "Revise Operating Systems chapter 5", "Focus on scheduling algorithms and deadlocks.", "Study", "high", "in-progress", addDays(2)),
    base(9, "Submit DBMS assignment", "Normalization exercises and the ER diagram.", "Study", "high", "todo", addDays(4)),
    base(10, "Practice data structures problems", "Ten problems on trees and graphs.", "Study", "medium", "done", addDays(-1), addDays(-1), -8),
  ];
}
