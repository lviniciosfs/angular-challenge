import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { Task } from './app/task/task';

@Component({
  selector: 'app-root',
  imports: [Task],
  template: `
    <app-task><app-task>
  `,
})
export class App {
  name = 'Angular';
  counter = signal(0);
}

bootstrapApplication(App);
