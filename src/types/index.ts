export type Priority = 'Critical' | 'High' | 'Medium' | 'Low';
export type Status = 'ToDo' | 'InProgress' | 'InReview' | 'Done';
export type ViewType = 'kanban' | 'list' | 'timeline';
export type SortField = 'title' | 'priority' | 'dueDate';
export type SortDirection = 'asc' | 'desc';

export interface User {
  id: string;
  name: string;
  color: string;
  initials: string;
}

export interface Task {
  id: string;
  title: string;
  status: Status;
  priority: Priority;
  assigneeId: string;
  startDate: string | null; // ISO date string, nullable
  dueDate: string;          // ISO date string
  description?: string;
  tags?: string[];
}

export interface FilterState {
  statuses: Status[];
  priorities: Priority[];
  assignees: string[];
  dueDateFrom: string;
  dueDateTo: string;
}

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

export interface DragState {
  taskId: string;
  sourceStatus: Status;
  sourceIndex: number;
}

export interface SimulatedUser {
  id: string;
  name: string;
  color: string;
  initials: string;
  currentTaskId: string | null;
}
