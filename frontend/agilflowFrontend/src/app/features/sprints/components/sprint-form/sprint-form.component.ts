import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../../../core/services/toast.service';
import { SPRINT_STATUS_LABELS, SprintStatus } from '../../../../shared/models/enums';
import { DIALOG_DATA, DialogRef } from '../../../../shared/services/dialog.service';
import { toIsoDate } from '../../../../shared/utils/date.utils';
import { ProjectResponse } from '../../../projects/models/project.model';
import { ProjectService } from '../../../projects/services/project.service';
import { TeamResponse } from '../../../teams/models/team.model';
import { TeamService } from '../../../teams/services/team.service';
import { SprintResponse } from '../../models/sprint.model';
import { SprintService } from '../../services/sprint.service';

export interface SprintFormDialogData {
  sprint: SprintResponse | null;
}

@Component({
  selector: 'app-sprint-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './sprint-form.component.html',
})
export class SprintFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly sprintService = inject(SprintService);
  private readonly projectService = inject(ProjectService);
  private readonly teamService = inject(TeamService);
  private readonly toast = inject(ToastService);
  readonly data = inject<SprintFormDialogData>(DIALOG_DATA);
  readonly dialogRef = inject(DialogRef<SprintFormComponent, boolean>);

  projects: ProjectResponse[] = [];
  teams: TeamResponse[] = [];
  saving = false;
  readonly statuses = Object.values(SprintStatus);

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    goal: [''],
    startDate: [toIsoDate(new Date()) ?? '', [Validators.required]],
    endDate: ['', [Validators.required]],
    status: [SprintStatus.PLANNED, [Validators.required]],
    projectId: ['', [Validators.required]],
    teamId: [''],
  });

  constructor() {
    this.projectService.findAll().subscribe((projects) => {
      this.projects = projects;
      if (!this.data.sprint) {
        this.form.patchValue({ projectId: projects[0]?.id ?? '' });
      }
    });
    this.teamService.findAll().subscribe((teams) => {
      this.teams = teams;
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
      teamId: value.teamId || null,
    };

    const request$ = this.sprint
      ? this.sprintService.update(this.sprint.id, request)
      : this.sprintService.create({
          ...request,
          projectId: value.projectId ?? '',
        });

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
        startDate: toIsoDate(this.sprint.startDate) ?? '',
        endDate: toIsoDate(this.sprint.endDate) ?? '',
        status: this.sprint.status,
        projectId: this.sprint.projectId,
        teamId: this.sprint.teamId ?? '',
      });
    } else {
      const start = new Date();
      const end = new Date();
      end.setDate(end.getDate() + 14);

      this.form.reset({
        name: '',
        goal: '',
        startDate: toIsoDate(start) ?? '',
        endDate: toIsoDate(end) ?? '',
        status: SprintStatus.PLANNED,
        projectId: this.projects[0]?.id ?? '',
      });
    }
  }
}
