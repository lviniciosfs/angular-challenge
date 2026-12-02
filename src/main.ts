import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { TaskComponent } from './app/task/task.component';

@Component({
  selector: 'app-root',
  imports: [TaskComponent],
  template: `
    <app-task />
  `,
})
export class App {}

bootstrapApplication(App);
