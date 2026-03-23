import type { FilterState, Priority, SortConfig, SortField, SortDirection, Status, Task } from '../types';

const PRIORITY_ORDER: Record<Priority, number> = {
  Critical: 0, High: 1, Medium: 2, Low: 3,
};

export function applyFilters(tasks: Task[], filters: FilterState): Task[] {
  return tasks.filter((task) => {
    if (filters.statuses.length > 0 && !filters.statuses.includes(task.status)) return false;
    if (filters.priorities.length > 0 && !filters.priorities.includes(task.priority)) return false;
    if (filters.assignees.length > 0 && !filters.assignees.includes(task.assigneeId)) return false;
    if (filters.dueDateFrom && task.dueDate < filters.dueDateFrom) return false;
    if (filters.dueDateTo && task.dueDate > filters.dueDateTo) return false;
    return true;
  });
}

export function applySort(tasks: Task[], sort: SortConfig): Task[] {
  const sorted = [...tasks];
  sorted.sort((a, b) => {
    let cmp = 0;
    if (sort.field === 'title') {
      cmp = a.title.localeCompare(b.title);
    } else if (sort.field === 'priority') {
      cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    } else if (sort.field === 'dueDate') {
      cmp = a.dueDate.localeCompare(b.dueDate);
    }
    return sort.direction === 'asc' ? cmp : -cmp;
  });
  return sorted;
}

export function hasActiveFilters(filters: FilterState): boolean {
  return (
    filters.statuses.length > 0 ||
    filters.priorities.length > 0 ||
    filters.assignees.length > 0 ||
    !!filters.dueDateFrom ||
    !!filters.dueDateTo
  );
}

export const DEFAULT_FILTERS: FilterState = {
  statuses: [],
  priorities: [],
  assignees: [],
  dueDateFrom: '',
  dueDateTo: '',
};

export const DEFAULT_SORT: SortConfig = {
  field: 'dueDate',
  direction: 'asc',
};

export function toggleSort(current: SortConfig, field: SortField): SortConfig {
  if (current.field === field) {
    return { field, direction: current.direction === 'asc' ? 'desc' : 'asc' };
  }
  return { field, direction: 'asc' };
}

export function groupByStatus(tasks: Task[]): Record<Status, Task[]> {
  const groups: Record<Status, Task[]> = {
    ToDo: [], InProgress: [], InReview: [], Done: [],
  };
  for (const task of tasks) {
    groups[task.status].push(task);
  }
  return groups;
}
