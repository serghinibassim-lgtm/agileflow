import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { ToastService } from '../../../../core/services/toast.service';
import {
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  TaskPriority,
  TaskStatus,
} from '../../../../shared/models/enums';
import { parseIsoDate, toIsoDate } from '../../../../shared/utils/date.utils';
import { BacklogItemResponse } from '../../../backlog/models/backlog.model';
import { BacklogService } from '../../../backlog/services/backlog.service';
import { SprintBacklogItemResponse } from '../../../sprints/models/sprint.model';
import { SprintService } from '../../../sprints/services/sprint.service';
import { UserResponse } from '../../../users/models/user.model';
import { UserService } from '../../../users/services/user.service';
import { TaskResponse } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

export interface TaskFormDialogData {
  task: TaskResponse | null;
  defaultStatus: TaskStatus;
}

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './task-form.component.html',
})
export class TaskFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly sprintService = inject(SprintService);
  private readonly backlogService = inject(BacklogService);
  private readonly userService = inject(UserService);
  private readonly toast = inject(ToastService);
  readonly data = inject<TaskFormDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<TaskFormComponent, boolean>);

  sprintItems: SprintBacklogItemResponse[] = [];
  backlogItems: BacklogItemResponse[] = [];
  users: UserResponse[] = [];
  saving = false;
  readonly statuses = Object.values(TaskStatus);
  readonly priorities = Object.values(TaskPriority);

  readonly form = this.fb.group({
    title: ['', [Validators.required]],
    description: [''],
    status: [TaskStatus.TODO, [Validators.required]],
    priority: [TaskPriority.MEDIUM, [Validators.required]],
    dueDate: [null as Date | null],
    assignedToId: [''],
    sprintBacklogItemId: ['', [Validators.required]],
  });

  constructor() {
    this.sprintService.findSprintBacklogItems().subscribe((items) => {
      this.sprintItems = items;
      if (!this.data.task) {
        this.form.patchValue({ sprintBacklogItemId: items[0]?.id ?? '' });
      }
    });
    this.backlogService.findAll().subscribe((items) => (this.backlogItems = items));
    this.userService.findAll().subscribe((users) => (this.users = users));
    this.load();
  }

  get task(): TaskResponse | null {
    return this.data.task;
  }

  statusLabel(status: TaskStatus): string {
    return TASK_STATUS_LABELS[status] ?? status;
  }

  priorityLabel(priority: TaskPriority): string {
    return TASK_PRIORITY_LABELS[priority] ?? priority;
  }

  sprintItemLabel(item: SprintBacklogItemResponse): string {
    const backlog = this.backlogItems.find((backlogItem) => backlogItem.id === item.backlogItemId);
    return backlog ? backlog.title : `Sprint item ${item.id.slice(0, 8)}`;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const request = {
      title: value.title ?? '',
      description: value.description || null,
      status: value.status ?? TaskStatus.TODO,
      priority: value.priority ?? TaskPriority.MEDIUM,
      dueDate: toIsoDate(value.dueDate),
      assignedToId: value.assignedToId || null,
    };

    this.saving = true;
    const request$ = this.task
      ? this.taskService.update(this.task.id, request)
      : this.taskService.create({
          ...request,
          sprintBacklogItemId: value.sprintBacklogItemId ?? '',
        });

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.toast.success(this.task ? 'Tâche mise à jour.' : 'Tâche créée.');
        this.dialogRef.close(true);
      },
      error: () => (this.saving = false),
    });
  }

  private load(): void {
    if (this.task) {
      this.form.patchValue({
        title: this.task.title,
        description: this.task.description ?? '',
        status: this.task.status,
        priority: this.task.priority,
        dueDate: parseIsoDate(this.task.dueDate),
        assignedToId: this.task.assignedToId ?? '',
        sprintBacklogItemId: this.task.sprintBacklogItemId ?? '',
      });
      this.form.controls.sprintBacklogItemId.clearValidators();
      this.form.controls.sprintBacklogItemId.updateValueAndValidity();
    } else {
      this.form.reset({
        title: '',
        description: '',
        status: this.data.defaultStatus,
        priority: TaskPriority.MEDIUM,
        dueDate: null,
        assignedToId: '',
        sprintBacklogItemId: this.sprintItems[0]?.id ?? '',
      });
      this.form.controls.sprintBacklogItemId.setValidators([Validators.required]);
      this.form.controls.sprintBacklogItemId.updateValueAndValidity();
    }
  }
}
