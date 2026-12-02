import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ITask, TaskService } from './task.service';


@Component({
  selector: 'app-task',
  imports: [ReactiveFormsModule],
  templateUrl: './task.html',
  styleUrl: './task.css',
})
export class Task implements OnInit {
  taskService = inject(TaskService)
  formBuilder = inject(FormBuilder)

  columns = ['To Do', 'In Progress', 'Done']

  toDotasks: ITask[] = [];
  inProgressTask: ITask[] = [];
  doneTask: ITask[] = [];

  taskForm = this.formBuilder.group<Partial<ITask>>({
    title: '',
    description: '',
    priority: 'Low',
  })

  ngOnInit(){
    this.toDotasks = this.taskService.getToDoTask();
    this.inProgressTask = this.taskService.getInProgressTask();
    this.doneTask = this.taskService.getDoneTask();
  }

  addTask(){
    console.log(this.taskForm.value)
    this.taskService.addTask(this.taskForm.value)
    this.toDotasks = this.taskService.getToDoTask();
    this.taskForm.reset();
  }

  deleteToDoTask(taskId: string){
    this.toDotasks = this.taskService.deleteToDoTask(taskId);
  }

  deleteInProgressTask(taskId: string){
    this.inProgressTask = this.taskService.deleteInProgressTask(taskId);
  }

  deleteDoneTask(taskId: string){
    this.doneTask = this.taskService.deleteDoneTask(taskId);
  }

  moveToInProgress(taskId: string){
    this.inProgressTask = this.taskService.moveToInProgress(taskId);
    this.deleteToDoTask(taskId);
  }
}
