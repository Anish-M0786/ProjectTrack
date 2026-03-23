import type { FilterState, Priority, Status } from '../types';
import { DEFAULT_FILTERS } from './filterUtils';

export function filtersToParams(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.statuses.length) params.set('statuses', filters.statuses.join(','));
  if (filters.priorities.length) params.set('priorities', filters.priorities.join(','));
  if (filters.assignees.length) params.set('assignees', filters.assignees.join(','));
  if (filters.dueDateFrom) params.set('dueDateFrom', filters.dueDateFrom);
  if (filters.dueDateTo) params.set('dueDateTo', filters.dueDateTo);
  return params;
}

export function paramsToFilters(search: string): FilterState {
  const params = new URLSearchParams(search);
  return {
    statuses: params.get('statuses')
      ? (params.get('statuses')!.split(',') as Status[])
      : [],
    priorities: params.get('priorities')
      ? (params.get('priorities')!.split(',') as Priority[])
      : [],
    assignees: params.get('assignees')
      ? params.get('assignees')!.split(',')
      : [],
    dueDateFrom: params.get('dueDateFrom') ?? '',
    dueDateTo: params.get('dueDateTo') ?? '',
  };
}

export function syncFiltersToURL(filters: FilterState): void {
  const params = filtersToParams(filters);
  const newSearch = params.toString();
  const currentSearch = window.location.search.replace('?', '');
  if (newSearch !== currentSearch) {
    const newUrl = newSearch
      ? `${window.location.pathname}?${newSearch}`
      : window.location.pathname;
    window.history.pushState({}, '', newUrl);
  }
}

export function readFiltersFromURL(): FilterState {
  return paramsToFilters(window.location.search);
}

export function clearURLFilters(): void {
  window.history.pushState({}, '', window.location.pathname);
}
