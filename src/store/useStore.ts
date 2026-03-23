import { create } from 'zustand';
import type { Task, FilterState, SortConfig, ViewType, Status } from '../types';
import { SEED_TASKS } from '../data/seedData';
import { DEFAULT_FILTERS, DEFAULT_SORT } from '../utils/filterUtils';
import { readFiltersFromURL, syncFiltersToURL } from '../utils/urlSync';

interface AppStore {
  // Data
  tasks: Task[];

  // View state
  activeView: ViewType;
  setView: (view: ViewType) => void;

  // Filters
  filters: FilterState;
  setFilters: (filters: Partial<FilterState>) => void;
  clearFilters: () => void;

  // Sort (for list view)
  sort: SortConfig;
  setSort: (sort: SortConfig) => void;

  // Task mutations
  updateTaskStatus: (taskId: string, status: Status) => void;
  moveTask: (taskId: string, targetStatus: Status, targetIndex: number) => void;

  // Initialize from URL
  initFromURL: () => void;
}

export const useStore = create<AppStore>((set, get) => ({
  tasks: SEED_TASKS,
  activeView: 'kanban',

  setView: (view) => set({ activeView: view }),

  filters: DEFAULT_FILTERS,

  setFilters: (partial) => {
    const newFilters = { ...get().filters, ...partial };
    set({ filters: newFilters });
    syncFiltersToURL(newFilters);
  },

  clearFilters: () => {
    set({ filters: DEFAULT_FILTERS });
    syncFiltersToURL(DEFAULT_FILTERS);
  },

  sort: DEFAULT_SORT,
  setSort: (sort) => set({ sort }),

  updateTaskStatus: (taskId, status) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, status } : t
      ),
    }));
  },

  moveTask: (taskId, targetStatus, targetIndex) => {
    set((state) => {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return state;

      // Remove from current position
      const rest = state.tasks.filter((t) => t.id !== taskId);

      // Update status and insert at target index in that column
      const updatedTask = { ...task, status: targetStatus };

      // Find insertion point: insert after the targetIndex-th task with targetStatus
      let count = 0;
      let insertionIndex = rest.length; // default: append at end

      for (let i = 0; i < rest.length; i++) {
        if (rest[i].status === targetStatus) {
          if (count === targetIndex) {
            insertionIndex = i;
            break;
          }
          count++;
        }
      }

      const newTasks = [
        ...rest.slice(0, insertionIndex),
        updatedTask,
        ...rest.slice(insertionIndex),
      ];

      return { tasks: newTasks };
    });
  },

  initFromURL: () => {
    const urlFilters = readFiltersFromURL();
    // Only set if there are any params in URL
    const hasParams = window.location.search.length > 1;
    if (hasParams) {
      set({ filters: urlFilters });
    }
  },
}));
