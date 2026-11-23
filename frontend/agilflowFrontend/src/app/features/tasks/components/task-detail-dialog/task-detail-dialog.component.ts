import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastService } from '../../../../core/services/toast.service';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { ConfirmService } from '../../../../shared/services/confirm.service';
import { formatDate } from '../../../../shared/utils/date.utils';
import { AuthService } from '../../../auth/services/auth.service';
import { BacklogItemResponse } from '../../../backlog/models/backlog.model';
import { BacklogService } from '../../../backlog/services/backlog.service';
import { SprintBacklogItemResponse } from '../../../sprints/models/sprint.model';
import { SprintService } from '../../../sprints/services/sprint.service';
import { UserResponse } from '../../../users/models/user.model';
import { UserService } from '../../../users/services/user.service';
import { RoleName } from '../../../../shared/models/enums';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { CommentResponse, TaskResponse } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

export interface TaskDetailDialogData {
  task: TaskResponse;
}

export type TaskDetailAction = 'edit' | 'deleted' | 'changed';

@Component({
  selector: 'app-task-detail-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatBadgeModule,
    MatDividerModule,
    MatTooltipModule,
    InitialsPipe,
    StatusBadgeComponent,
  ],
  templateUrl: './task-detail-dialog.component.html',
})
export class TaskDetailDialogComponent {
  private readonly taskService = inject(TaskService);
  private readonly sprintService = inject(SprintService);
  private readonly backlogService = inject(BacklogService);
  private readonly userService = inject(UserService);
  readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);
  readonly data = inject<TaskDetailDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<TaskDetailDialogComponent, TaskDetailAction>);

  readonly comments = signal<CommentResponse[]>([]);
  readonly users = signal<UserResponse[]>([]);
  readonly sprintItems = signal<SprintBacklogItemResponse[]>([]);
  readonly backlogItems = signal<BacklogItemResponse[]>([]);
  readonly commentControl = new FormControl('', { nonNullable: true });
  changed = false;

  readonly task = this.data.task;
  readonly commentsForTask = computed(() =>
    this.comments().filter((comment) => comment.taskId === this.task.id),
  );

  readonly canDeleteTask = computed(() =>
    this.auth.hasAnyRole([
      RoleName.ADMIN_SYS,
      RoleName.ADMIN_ORGANISATION,
      RoleName.SCRUM_MASTER,
      RoleName.PRODUCT_OWNER,
      RoleName.DEVELOPPER,
    ]),
  );

  readonly canEditTask = computed(() =>
    this.auth.hasAnyRole([
      RoleName.ADMIN_SYS,
      RoleName.ADMIN_ORGANISATION,
      RoleName.SCRUM_MASTER,
      RoleName.DEVELOPPER,
      RoleName.PRODUCT_OWNER,
    ]),
  );

  canDeleteComment(comment: CommentResponse): boolean {
    const currentUserEmail = this.auth.user()?.email;
    const author = this.users().find((u) => u.userId === comment.authorId);
    const isAuthor = author?.email === currentUserEmail;
    const isAdmin = this.auth.hasAnyRole([
      RoleName.ADMIN_SYS,
      RoleName.ADMIN_ORGANISATION,
      RoleName.SCRUM_MASTER,
    ]);
    return isAuthor || isAdmin;
  }

  constructor() {
    this.userService.findAll().subscribe((users) => this.users.set(users));
    this.sprintService.findSprintBacklogItems().subscribe((items) => this.sprintItems.set(items));
    this.backlogService.findAll().subscribe((items) => this.backlogItems.set(items));
    this.loadComments();
  }

  userName(userId: string | null): string {
    if (!userId) {
      return 'Non assigné';
    }
    const user = this.users().find((item) => item.userId === userId);
    return user ? `${user.firstname} ${user.lastname}` : userId;
  }

  dueDateLabel(): string {
    return formatDate(this.task.dueDate);
  }

  sprintItemLabel(): string {
    const sprintItem = this.sprintItems().find((item) => item.id === this.task.sprintBacklogItemId);
    if (!sprintItem) {
      return '—';
    }
    const backlog = this.backlogItems().find((item) => item.id === sprintItem.backlogItemId);
    return backlog?.title ?? `Sprint item ${sprintItem.id.slice(0, 8)}`;
  }

  addComment(): void {
    const content = this.commentControl.value.trim();
    if (!content) {
      return;
    }
    const author = this.users().find((user) => user.email === this.auth.user()?.email);
    if (!author) {
      this.toast.error("Impossible d'identifier l'utilisateur courant.");
      return;
    }
    this.taskService
      .addComment({ taskId: this.task.id, authorId: author.userId, content })
      .subscribe(() => {
        this.toast.success('Commentaire ajouté.');
        this.commentControl.reset();
        this.changed = true;
        this.loadComments();
      });
  }

  removeComment(comment: CommentResponse): void {
    this.taskService.deleteComment(comment.id).subscribe(() => {
      this.toast.success('Commentaire supprimé.');
      this.changed = true;
      this.loadComments();
    });
  }

  edit(): void {
    this.dialogRef.close('edit');
  }

  removeTask(): void {
    this.confirmService
      .delete(`Supprimer la tâche "${this.task.title}" ?`, 'Supprimer la tâche')
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }
        this.taskService.delete(this.task.id).subscribe(() => {
          this.toast.success('Tâche supprimée.');
          this.dialogRef.close('deleted');
        });
      });
  }

  close(): void {
    this.dialogRef.close(this.changed ? 'changed' : undefined);
  }

  private loadComments(): void {
    this.taskService.findComments().subscribe((comments) => this.comments.set(comments));
  }
}
