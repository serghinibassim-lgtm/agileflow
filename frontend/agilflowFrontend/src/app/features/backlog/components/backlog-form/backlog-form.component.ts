import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { ToastService } from '../../../../core/services/toast.service';
import {
  BACKLOG_ITEM_STATUS_LABELS,
  BACKLOG_ITEM_TYPE_LABELS,
  BacklogItemStatus,
  BacklogItemType,
} from '../../../../shared/models/enums';
import { ProjectResponse } from '../../../projects/models/project.model';
import { ProjectService } from '../../../projects/services/project.service';
import { BacklogItemResponse } from '../../models/backlog.model';
import { BacklogService } from '../../services/backlog.service';

export interface BacklogFormDialogData {
  item: BacklogItemResponse | null;
}

@Component({
  selector: 'app-backlog-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './backlog-form.component.html',
})
export class BacklogFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly backlogService = inject(BacklogService);
  private readonly projectService = inject(ProjectService);
  private readonly toast = inject(ToastService);
  readonly data = inject<BacklogFormDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<BacklogFormComponent, boolean>);

  projects: ProjectResponse[] = [];
  saving = false;
  readonly types = Object.values(BacklogItemType);
  readonly statuses = Object.values(BacklogItemStatus);

  readonly form = this.fb.group({
    title: ['', [Validators.required]],
    description: [''],
    type: [BacklogItemType.USER_STORY, [Validators.required]],
    status: [BacklogItemStatus.NEW, [Validators.required]],
    priority: [1 as number | null],
    storyPoints: [0 as number | null],
    projectId: ['', [Validators.required]],
  });

  constructor() {
    this.projectService.findAll().subscribe((projects) => {
      this.projects = projects;
      if (!this.data.item) {
        this.form.patchValue({ projectId: projects[0]?.id ?? '' });
      }
    });
    this.load();
  }

  get item(): BacklogItemResponse | null {
    return this.data.item;
  }

  typeLabel(type: BacklogItemType): string {
    return BACKLOG_ITEM_TYPE_LABELS[type] ?? type;
  }

  statusLabel(status: BacklogItemStatus): string {
    return BACKLOG_ITEM_STATUS_LABELS[status] ?? status;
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
      type: value.type ?? BacklogItemType.USER_STORY,
      status: value.status ?? BacklogItemStatus.NEW,
      priority: value.priority === null ? null : Number(value.priority),
      storyPoints: value.storyPoints === null ? null : Number(value.storyPoints),
    };

    this.saving = true;
    const request$ = this.item
      ? this.backlogService.update(this.item.id, request)
      : this.backlogService.create({ ...request, projectId: value.projectId ?? '' });

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.toast.success(this.item ? 'Élément mis à jour.' : 'Élément ajouté au backlog.');
        this.dialogRef.close(true);
      },
      error: () => (this.saving = false),
    });
  }

  private load(): void {
    if (this.item) {
      this.form.patchValue({
        title: this.item.title,
        description: this.item.description ?? '',
        type: this.item.type,
        status: this.item.status,
        priority: this.item.priority ?? 1,
        storyPoints: this.item.storyPoints ?? 0,
        projectId: this.item.projectId ?? '',
      });
    } else {
      this.form.reset({
        title: '',
        description: '',
        type: BacklogItemType.USER_STORY,
        status: BacklogItemStatus.NEW,
        priority: 1,
        storyPoints: 0,
        projectId: this.projects[0]?.id ?? '',
      });
    }
  }
}
