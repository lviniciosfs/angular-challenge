import { Injectable, signal } from '@angular/core';
import { Task } from './task';

type status = 'To Do' | 'In Progress' | 'Done'

export interface ITask {
  id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'To Do' | 'In Progress' | 'Done';
  createdDate: Date;
}

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  tasks = signal<ITask[]>([
  { id: '1', title: 'Review navigation', description: 'Check keyboard access.',
    priority: 'High', status: 'To Do', createdDate: new Date('2026-09-15') },
  { id: '2', title: 'Refactor task card', description: 'Separate display logic.',
    priority: 'Medium', status: 'In Progress', createdDate: new Date('2026-09-16') },
  { id: '3', title: 'Add empty state', description: 'Show guidance for empty columns.',
    priority: 'Low', status: 'Done', createdDate: new Date('2026-09-17') }
]);
  
  addTask(task: any){
    const addedTask: ITask = {
      id: Math.random().toString(),
      title: task.title as string,
      description: task.description as string,
      priority: task.priority as 'Low' | 'Medium' | 'High',
      status: 'To Do',
      createdDate: new Date(),
    }
    console.log(task)
    this.tasks.set([...this.tasks(), addedTask])
  }

  getToDoTask(): ITask[]{
    return this.tasks().filter(t => t.status === 'To Do')
  }

  getInProgressTask(): ITask[]{
    return this.tasks().filter(t => t.status === 'In Progress')
  }

  getDoneTask(): ITask[]{
    return this.tasks().filter(t => t.status === 'Done')
  }

  deleteToDoTask(taskId: string){
    return this.getToDoTask().filter(t => t.id !== taskId)
  }

  deleteInProgressTask(taskId: string){
    return this.getInProgressTask().filter(t => t.id !== taskId)
  }

  deleteDoneTask(taskId: string){
    return this.getDoneTask().filter(t => t.id !== taskId)
  }

  moveToInProgress(taskId: string){
    this.tasks().filter(t => t.id === taskId).map(i => i.status = 'In Progress')
    return this.getInProgressTask();
  }

  moveToDone(taskId: string){
    this.tasks().filter(t => t.id === taskId).map(i => i.status = 'Done')
    return this.getDoneTask();
  }
}
