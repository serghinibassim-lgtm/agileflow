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
import { SPRINT_STATUS_LABELS, SprintStatus } from '../../../../shared/models/enums';
import { parseIsoDate, toIsoDate } from '../../../../shared/utils/date.utils';
import { ProjectResponse } from '../../../projects/models/project.model';
import { ProjectService } from '../../../projects/services/project.service';
import { SprintResponse } from '../../models/sprint.model';
import { SprintService } from '../../services/sprint.service';

export interface SprintFormDialogData {
  sprint: SprintResponse | null;
}

@Component({
  selector: 'app-sprint-form',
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
  templateUrl: './sprint-form.component.html',
})
export class SprintFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly sprintService = inject(SprintService);
  private readonly projectService = inject(ProjectService);
  private readonly toast = inject(ToastService);
  readonly data = inject<SprintFormDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<SprintFormComponent, boolean>);

  projects: ProjectResponse[] = [];
  saving = false;
  readonly statuses = Object.values(SprintStatus);

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    goal: [''],
    startDate: [new Date() as Date | null, [Validators.required]],
    endDate: [new Date() as Date | null, [Validators.required]],
    status: [SprintStatus.PLANNED, [Validators.required]],
    projectId: ['', [Validators.required]],
  });

  constructor() {
    this.projectService.findAll().subscribe((projects) => {
      this.projects = projects;
      if (!this.data.sprint) {
        this.form.patchValue({ projectId: projects[0]?.id ?? '' });
      }
    });
    this.load();
  }

  get sprint(): SprintResponse | null {
    return this.data.sprint;
  }

  statusLabel(status: SprintStatus): string {
    return SPRINT_STATUS_LABELS[status] ?? status;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const startDate = toIsoDate(value.startDate);
    const endDate = toIsoDate(value.endDate);
    if (!startDate || !endDate) {
      return;
    }

    this.saving = true;
    const request = {
      name: value.name ?? '',
      goal: value.goal || null,
      startDate,
      endDate,
      status: value.status ?? SprintStatus.PLANNED,
    };

    const request$ = this.sprint
      ? this.sprintService.update(this.sprint.id, request)
      : this.sprintService.create({ ...request, projectId: value.projectId ?? '' });

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.toast.success(this.sprint ? 'Sprint mis à jour.' : 'Sprint créé.');
        this.dialogRef.close(true);
      },
      error: () => (this.saving = false),
    });
  }

  private load(): void {
    if (this.sprint) {
      this.form.patchValue({
        name: this.sprint.name,
        goal: this.sprint.goal ?? '',
        startDate: parseIsoDate(this.sprint.startDate),
        endDate: parseIsoDate(this.sprint.endDate),
        status: this.sprint.status,
        projectId: this.sprint.projectId ?? '',
      });
    } else {
      const today = new Date();
      const end = new Date();
      end.setDate(today.getDate() + 14);
      this.form.reset({
        name: 'Sprint 1',
        goal: '',
        startDate: today,
        endDate: end,
        status: SprintStatus.PLANNED,
        projectId: this.projects[0]?.id ?? '',
      });
    }
  }
}
