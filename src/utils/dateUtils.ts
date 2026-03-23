export interface DateLabel {
  label: string;
  isOverdue: boolean;
  isDueToday: boolean;
  daysOverdue: number;
}

export function getDateLabel(dueDate: string): DateLabel {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  const diffMs = due.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  const isOverdue = diffDays < 0;
  const isDueToday = diffDays === 0;
  const daysOverdue = isOverdue ? Math.abs(diffDays) : 0;

  let label: string;
  if (isDueToday) {
    label = 'Due Today';
  } else if (isOverdue && daysOverdue > 7) {
    label = `${daysOverdue}d overdue`;
  } else if (isOverdue) {
    label = formatDate(dueDate);
  } else {
    label = formatDate(dueDate);
  }

  return { label, isOverdue, isDueToday, daysOverdue };
}

export function formatDate(isoDate: string): string {
  const d = new Date(isoDate);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getCurrentMonthDays(): Date[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: Date[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(new Date(year, month, d));
  }
  return days;
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

export function toISODate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function daysBetween(a: string, b: string): number {
  const da = new Date(a);
  const db = new Date(b);
  return Math.round((db.getTime() - da.getTime()) / (1000 * 60 * 60 * 24));
}
