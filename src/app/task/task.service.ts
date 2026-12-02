import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { TaskStorageService } from './task-storage.service';
import { NewTask, Task, TaskStatus } from './task.model';

export const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Review navigation', description: 'Check keyboard access.',
    priority: 'High', status: 'To Do', createdDate: new Date('2026-09-15') },
  { id: '2', title: 'Refactor task card', description: 'Separate display logic.',
    priority: 'Medium', status: 'In Progress', createdDate: new Date('2026-09-16') },
  { id: '3', title: 'Add empty state', description: 'Show guidance for empty columns.',
    priority: 'Low', status: 'Done', createdDate: new Date('2026-09-17') },
];

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private readonly storage = inject(TaskStorageService);
  private readonly tasksState = signal<Task[]>(this.storage.load() ?? INITIAL_TASKS);

  readonly tasks = this.tasksState.asReadonly();
  readonly toDoTasks = computed(() => this.byStatus('To Do'));
  readonly inProgressTasks = computed(() => this.byStatus('In Progress'));
  readonly doneTasks = computed(() => this.byStatus('Done'));
  readonly counts = computed(() => ({
    total: this.tasksState().length,
    toDo: this.toDoTasks().length,
    inProgress: this.inProgressTasks().length,
    done: this.doneTasks().length,
  }));

  constructor() {
    effect(() => this.storage.save(this.tasksState()));
  }

  addTask(newTask: NewTask) {
    const addedTask: Task = {
      ...newTask,
      title: newTask.title.trim(),
      description: newTask.description.trim(),
      id: Math.random().toString(),
      status: 'To Do',
      createdDate: new Date(),
    };
    this.tasksState.update(tasks => [...tasks, addedTask]);
  }

  deleteTask(taskId: string) {
    this.tasksState.update(tasks => tasks.filter(t => t.id !== taskId));
  }

  moveTask(taskId: string, status: TaskStatus) {
    this.tasksState.update(tasks => tasks.map(t => (t.id === taskId ? { ...t, status } : t)));
  }

  private byStatus(status: TaskStatus): Task[] {
    return this.tasksState().filter(t => t.status === status);
  }
}
