import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { Component, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { combineLatest, debounceTime, distinctUntilChanged, map, startWith, take } from 'rxjs';
import { NewTask, Task, TaskPriority, TaskStatus } from './task.model';
import { AddTaskDialogComponent } from './add-task-dialog/add-task-dialog.component';
import { TaskService } from './task.service';
import {
  PriorityFilter,
  SortChoice,
  compareTasks,
  matchesPriority,
  matchesSearch,
} from './task-view.utils';

interface BoardColumn {
  status: TaskStatus;
  key: keyof BoardViewModel;
  countKey: 'toDo' | 'inProgress' | 'done';
}

interface BoardViewModel {
  toDo: Task[];
  inProgress: Task[];
  done: Task[];
}

@Component({
  selector: 'app-task',
  imports: [
    ReactiveFormsModule,
    DragDropModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './task.component.html',
  styleUrl: './task.component.css',
})
export class TaskComponent {
  private readonly taskService = inject(TaskService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);

  readonly columns: readonly BoardColumn[] = [
    { status: 'To Do', key: 'toDo', countKey: 'toDo' },
    { status: 'In Progress', key: 'inProgress', countKey: 'inProgress' },
    { status: 'Done', key: 'done', countKey: 'done' },
  ];

  readonly priorities: TaskPriority[] = ['Low', 'Medium', 'High'];
  readonly priorityFilters: PriorityFilter[] = ['All', ...this.priorities];
  readonly sortChoices: SortChoice[] = [
    { value: 'oldest', label: 'Created date (oldest first)' },
    { value: 'newest', label: 'Created date (newest first)' },
    { value: 'priorityDesc', label: 'Priority (high to low)' },
    { value: 'priorityAsc', label: 'Priority (low to high)' },
  ];

  readonly counts = this.taskService.counts;

  readonly searchControl = this.formBuilder.nonNullable.control('');
  readonly priorityFilterControl = this.formBuilder.nonNullable.control<PriorityFilter>('All');
  readonly sortControlControl = this.formBuilder.nonNullable.control<SortChoice['value']>('oldest');

  private readonly search$ = this.searchControl.valueChanges.pipe(
    debounceTime(150),
    distinctUntilChanged(),
    startWith(this.searchControl.value),
  );
  private readonly priorityFilter$ = this.priorityFilterControl.valueChanges.pipe(
    startWith(this.priorityFilterControl.value),
  );
  private readonly sort$ = this.sortControlControl.valueChanges.pipe(
    startWith(this.sortControlControl.value),
  );

  readonly board = toSignal(
    combineLatest([
      toObservable(this.taskService.toDoTasks).pipe(startWith(this.taskService.toDoTasks())),
      toObservable(this.taskService.inProgressTasks).pipe(startWith(this.taskService.inProgressTasks())),
      toObservable(this.taskService.doneTasks).pipe(startWith(this.taskService.doneTasks())),
      this.search$,
      this.priorityFilter$,
      this.sort$,
    ]).pipe(
      map(([toDo, inProgress, done, search, priority, sort]): BoardViewModel => {
        const view = (tasks: Task[]): Task[] =>
          tasks
            .filter(t => matchesPriority(t, priority) && matchesSearch(t, search))
            .sort(compareTasks(sort));
        return { toDo: view(toDo), inProgress: view(inProgress), done: view(done) };
      }),
    ),
    { requireSync: true },
  );

  openAddTaskDialog() {
    this.dialog
      .open<AddTaskDialogComponent, undefined, NewTask>(AddTaskDialogComponent, { width: '400px' })
      .afterClosed()
      .pipe(take(1))
      .subscribe(newTask => {
        if (newTask) {
          this.taskService.addTask(newTask);
        }
      });
  }

  deleteTask(taskId: string) {
    this.taskService.deleteTask(taskId);
  }

  drop(event: CdkDragDrop<TaskStatus, TaskStatus, Task>) {
    if (event.previousContainer === event.container) {
      return;
    }
    this.taskService.moveTask(event.item.data.id, event.container.data);
  }
}
