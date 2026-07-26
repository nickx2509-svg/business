// lib/taskFormatter.ts

/**
 * Formats a deadline into a friendly label.
 *
 * Examples:
 * Today
 * Tomorrow
 * Yesterday
 * 3 days left
 * Overdue by 2 days
 * -
 */

export function formatDueDate(deadline?: Date | string | null): string {
  if (!deadline) return "-";

  const due = new Date(deadline);

  const today = new Date();

  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  const diff = due.getTime() - today.getTime();

  const days = Math.round(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return "Today";

  if (days === 1) return "Tomorrow";

  if (days === -1) return "Yesterday";

  if (days > 1) return `${days} days left`;

  return `Overdue by ${Math.abs(days)} day${Math.abs(days) > 1 ? "s" : ""}`;
}
