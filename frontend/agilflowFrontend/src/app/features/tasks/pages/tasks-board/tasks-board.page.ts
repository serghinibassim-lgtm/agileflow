import { NgClass } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastService } from '../../../../core/services/toast.service';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { TASK_STATUS_LABELS, TaskStatus } from '../../../../shared/models/enums';
import { formatDate } from '../../../../shared/utils/date.utils';
import { UserResponse } from '../../../users/models/user.model';
import { UserService } from '../../../users/services/user.service';
import {
  TaskFormComponent,
  TaskFormDialogData,
} from '../../components/task-form/task-form.component';
import {
  TaskDetailAction,
  TaskDetailDialogComponent,
  TaskDetailDialogData,
} from '../../components/task-detail-dialog/task-detail-dialog.component';
import { CommentResponse, TaskResponse } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

interface BoardColumn {
  status: TaskStatus;
  label: string;
  accent: string;
}

@Component({
  selector: 'app-tasks-board-page',
  standalone: true,
  imports: [
    PageHeaderComponent,
    StatusBadgeComponent,
    InitialsPipe,
    NgClass,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatBadgeModule,
    MatTooltipModule,
  ],
  templateUrl: './tasks-board.page.html',
})
export class TasksBoardPage {
  private readonly taskService = inject(TaskService);
  private readonly userService = inject(UserService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(MatDialog);

  readonly tasks = signal<TaskResponse[]>([]);
  readonly comments = signal<CommentResponse[]>([]);
  readonly users = signal<UserResponse[]>([]);
  private draggedTask: TaskResponse | null = null;

  readonly columns: BoardColumn[] = [
    { status: TaskStatus.TODO, label: 'À faire', accent: 'border-t-slate-400' },
    { status: TaskStatus.IN_PROGRESS, label: 'En cours', accent: 'border-t-sky-400' },
    { status: TaskStatus.IN_REVIEW, label: 'En revue', accent: 'border-t-amber-400' },
    { status: TaskStatus.DONE, label: 'Terminé', accent: 'border-t-emerald-400' },
    { status: TaskStatus.BLOCKED, label: 'Bloqué', accent: 'border-t-rose-400' },
  ];

  constructor() {
    this.load();
    this.userService.findAll().subscribe((users) => this.users.set(users));
  }

  load(): void {
    this.taskService.findAll().subscribe((tasks) => this.tasks.set(tasks));
    this.taskService.findComments().subscribe((comments) => this.comments.set(comments));
  }

  tasksByStatus(status: TaskStatus): TaskResponse[] {
    return this.tasks().filter((task) => task.status === status);
  }

  statusLabel(status: TaskStatus): string {
    return TASK_STATUS_LABELS[status] ?? status;
  }

  dateLabel(value: string | null): string {
    return formatDate(value);
  }

  userName(userId: string | null): string {
    if (!userId) {
      return 'Non assigné';
    }
    const user = this.users().find((item) => item.userId === userId);
    return user ? `${user.firstname} ${user.lastname}` : userId;
  }

  commentCount(taskId: string): number {
    return this.comments().filter((comment) => comment.taskId === taskId).length;
  }

  openCreate(status: TaskStatus = TaskStatus.TODO): void {
    this.dialog
      .open<TaskFormComponent, TaskFormDialogData, boolean>(TaskFormComponent, {
        data: { task: null, defaultStatus: status },
        width: '680px',
        maxWidth: '95vw',
        autoFocus: 'first-tabbable',
      })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.load();
        }
      });
  }

  openDetail(task: TaskResponse): void {
    this.dialog
      .open<TaskDetailDialogComponent, TaskDetailDialogData, TaskDetailAction>(TaskDetailDialogComponent, {
        data: { task },
        width: '760px',
        maxWidth: '95vw',
        autoFocus: 'first-tabbable',
      })
      .afterClosed()
      .subscribe((action) => {
        if (action === 'edit') {
          this.openEdit(task);
        } else if (action === 'changed' || action === 'deleted') {
          this.load();
        }
      });
  }

  dragStart(event: DragEvent, task: TaskResponse): void {
    this.draggedTask = task;
    event.dataTransfer?.setData('text/plain', task.id);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
  }

  dropOnColumn(event: DragEvent, status: TaskStatus): void {
    event.preventDefault();
    const task = this.draggedTask;
    this.draggedTask = null;
    if (!task || task.status === status) {
      return;
    }
    this.taskService
      .update(task.id, {
        title: task.title,
        description: task.description,
        status,
        priority: task.priority,
        dueDate: task.dueDate,
        assignedToId: task.assignedToId,
      })
      .subscribe(() => {
        this.toast.success(`Tâche déplacée vers « ${this.statusLabel(status)} ».`);
        this.load();
      });
  }

  private openEdit(task: TaskResponse): void {
    this.dialog
      .open<TaskFormComponent, TaskFormDialogData, boolean>(TaskFormComponent, {
        data: { task, defaultStatus: task.status },
        width: '680px',
        maxWidth: '95vw',
        autoFocus: 'first-tabbable',
      })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.load();
        }
      });
  }
}
