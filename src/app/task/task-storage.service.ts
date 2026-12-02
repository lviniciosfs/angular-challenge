import { Injectable } from '@angular/core';
import { Task } from './task.model';

@Injectable({ providedIn: 'root' })
export class TaskStorageService {
  readonly localStorageKey = 'taskApp'

  load(): Task[] | null {
    try {
      const raw = localStorage.getItem(this.localStorageKey);
      if (raw === null) {
        return null;
      }
      const parsed: Task[] = JSON.parse(raw);
      return parsed.map(t => ({ ...t, createdDate: new Date(t.createdDate) }));
    } catch {
      console.warn('Unable to read stored tasks');
      return null;
    }
  }

  save(tasks: readonly Task[]) {
    try {
      localStorage.setItem(this.localStorageKey, JSON.stringify(tasks));
    } catch {
      console.warn('Unable to save tasks to local storage.');
    }
  }
}
