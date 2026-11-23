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
import { PROJECT_STATUS_LABELS, ProjectStatus } from '../../../../shared/models/enums';
import { parseIsoDate, toIsoDate } from '../../../../shared/utils/date.utils';
import { OrganizationResponse } from '../../../organizations/models/organization.model';
import { OrganizationService } from '../../../organizations/services/organization.service';
import { ProjectResponse } from '../../models/project.model';
import { ProjectService } from '../../services/project.service';

export interface ProjectFormDialogData {
  project: ProjectResponse | null;
}

@Component({
  selector: 'app-project-form',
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
  templateUrl: './project-form.component.html',
})
export class ProjectFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly projectService = inject(ProjectService);
  private readonly organizationService = inject(OrganizationService);
  private readonly toast = inject(ToastService);
  readonly data = inject<ProjectFormDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<ProjectFormComponent, boolean>);

  organizations: OrganizationResponse[] = [];
  saving = false;
  readonly statuses = Object.values(ProjectStatus);

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    startDate: [new Date() as Date | null, [Validators.required]],
    endDate: [null as Date | null],
    status: [ProjectStatus.PLANNING, [Validators.required]],
    organizationId: ['', [Validators.required]],
  });

  constructor() {
    this.organizationService.findAll().subscribe((organizations) => {
      this.organizations = organizations;
      if (!this.data.project) {
        this.form.patchValue({ organizationId: organizations[0]?.id ?? '' });
      }
    });
    this.load();
  }

  get project(): ProjectResponse | null {
    return this.data.project;
  }

  statusLabel(status: ProjectStatus): string {
    return PROJECT_STATUS_LABELS[status] ?? status;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const startDate = toIsoDate(value.startDate);
    if (!startDate) {
      this.form.controls.startDate.setErrors({ required: true });
      return;
    }

    this.saving = true;
    const request = {
      name: value.name ?? '',
      description: value.description || null,
      startDate,
      endDate: toIsoDate(value.endDate),
      status: value.status ?? ProjectStatus.PLANNING,
    };

    const request$ = this.project
      ? this.projectService.update(this.project.id, request)
      : this.projectService.create({
          ...request,
          organizationId: value.organizationId ?? '',
        });

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.toast.success(this.project ? 'Projet mis à jour.' : 'Projet créé.');
        this.dialogRef.close(true);
      },
      error: () => (this.saving = false),
    });
  }

  private load(): void {
    if (this.project) {
      this.form.patchValue({
        name: this.project.name,
        description: this.project.description ?? '',
        startDate: parseIsoDate(this.project.startDate),
        endDate: parseIsoDate(this.project.endDate),
        status: this.project.status,
        organizationId: this.project.organizationId ?? '',
      });
    } else {
      this.form.reset({
        name: '',
        description: '',
        startDate: new Date(),
        endDate: null,
        status: ProjectStatus.PLANNING,
        organizationId: this.organizations[0]?.id ?? '',
      });
    }
  }
}
