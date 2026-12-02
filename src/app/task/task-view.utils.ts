import { Task, TaskPriority } from './task.model';

export type PriorityFilter = TaskPriority | 'All';
export type SortOption = 'newest' | 'oldest' | 'priorityDesc' | 'priorityAsc';

export interface SortChoice {
  value: SortOption;
  label: string;
}

const PRIORITY: Record<TaskPriority, number> = { Low: 0, Medium: 1, High: 2 };

export function matchesPriority(task: Task, filter: PriorityFilter): boolean {
  return filter === 'All' || task.priority === filter;
}

export function matchesSearch(task: Task, search: string): boolean {
  const term = search.trim().toLowerCase();
  return (
    term === '' ||
    task.title.toLowerCase().includes(term) ||
    task.description.toLowerCase().includes(term)
  );
}

export function compareTasks(sort: SortOption): (a: Task, b: Task) => number {
  const byDate = (a: Task, b: Task): number => a.createdDate.getTime() - b.createdDate.getTime();
  const byPriority = (a: Task, b: Task): number =>
    PRIORITY[a.priority] - PRIORITY[b.priority];
  switch (sort) {
    case 'newest':
      return (a, b) => byDate(b, a);
    case 'priorityDesc':
      return (a, b) => byPriority(b, a) || byDate(a, b);
    case 'priorityAsc':
      return (a, b) => byPriority(a, b) || byDate(a, b);
    default:
      return byDate;
  }
}
