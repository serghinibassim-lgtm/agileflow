import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../../../core/services/toast.service';
import { AuthService } from '../../../auth/services/auth.service';
import { PROJECT_STATUS_LABELS, ProjectStatus } from '../../../../shared/models/enums';
import { DIALOG_DATA, DialogRef } from '../../../../shared/services/dialog.service';
import { parseIsoDate, toIsoDate } from '../../../../shared/utils/date.utils';
import { OrganizationResponse } from '../../../organizations/models/organization.model';
import { OrganizationService } from '../../../organizations/services/organization.service';
import { ProjectResponse } from '../../models/project.model';
import { ProjectService } from '../../services/project.service';
import { TeamResponse } from '../../../teams/models/team.model';
import { TeamService } from '../../../teams/services/team.service';
import { UserResponse } from '../../../users/models/user.model';
import { UserService } from '../../../users/services/user.service';

export interface ProjectFormDialogData {
  project: ProjectResponse | null;
}

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './project-form.component.html',
})
export class ProjectFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly projectService = inject(ProjectService);
  private readonly organizationService = inject(OrganizationService);
  private readonly teamService = inject(TeamService);
  private readonly userService = inject(UserService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly data = inject<ProjectFormDialogData>(DIALOG_DATA);
  readonly dialogRef = inject(DialogRef<ProjectFormComponent, boolean>);

  organizations: OrganizationResponse[] = [];
  teams: TeamResponse[] = [];
  users: UserResponse[] = [];
  saving = false;
  readonly statuses = Object.values(ProjectStatus);

  get currentOrganizationId(): string | null {
    return this.auth.user()?.organizationId ?? null;
  }

  get isOrgScoped(): boolean {
    return !!this.currentOrganizationId;
  }

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    startDate: [toIsoDate(new Date()) ?? '', [Validators.required]],
    endDate: [''],
    status: [ProjectStatus.PLANNING, [Validators.required]],
    organizationId: ['', [Validators.required]],
    productOwnerId: [''],
    teamIds: [[] as string[]],
    archived: [false],
  });

  constructor() {
    this.organizationService.findAll().subscribe((organizations) => {
      if (this.isOrgScoped) {
        this.organizations = organizations.filter((o) => o.id === this.currentOrganizationId);
      } else {
        this.organizations = organizations;
      }
      const defaultOrgId = this.isOrgScoped
        ? (this.currentOrganizationId ?? '')
        : (organizations[0]?.id ?? '');
      if (!this.data.project) {
        this.form.patchValue({ organizationId: defaultOrgId });
      }
    });
    this.teamService.findAll().subscribe((teams) => {
      this.teams = this.isOrgScoped
        ? teams.filter((t) => t.organizationId === this.currentOrganizationId)
        : teams;
    });
    this.userService.findAll().subscribe((users) => {
      this.users = this.isOrgScoped
        ? users.filter((u) => u.organizationId === this.currentOrganizationId)
        : users;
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
      productOwnerId: value.productOwnerId || null,
      teamIds: value.teamIds || [],
      archived: value.archived ?? false,
    };

    const request$ = this.project
      ? this.projectService.update(this.project.id, request)
      : this.projectService.create({
          ...request,
          organizationId: this.currentOrganizationId ?? (value.organizationId ?? ''),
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
        startDate: toIsoDate(this.project.startDate) ?? '',
        endDate: toIsoDate(this.project.endDate) ?? '',
        status: this.project.status,
        organizationId: this.project.organizationId ?? '',
        productOwnerId: this.project.productOwnerId ?? '',
        teamIds: this.project.teamIds ?? [],
        archived: this.project.archived ?? false,
      });
    } else {
      this.form.reset({
        name: '',
        description: '',
        startDate: toIsoDate(new Date()) ?? '',
        endDate: '',
        status: ProjectStatus.PLANNING,
        organizationId: this.currentOrganizationId ?? (this.organizations[0]?.id ?? ''),
      });
    }
  }
}
