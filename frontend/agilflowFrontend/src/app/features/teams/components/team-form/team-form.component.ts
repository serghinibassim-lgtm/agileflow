import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../../../core/services/toast.service';
import { AuthService } from '../../../auth/services/auth.service';
import { DIALOG_DATA, DialogRef } from '../../../../shared/services/dialog.service';
import { OrganizationResponse } from '../../../organizations/models/organization.model';
import { OrganizationService } from '../../../organizations/services/organization.service';
import { TeamResponse } from '../../models/team.model';
import { TeamService } from '../../services/team.service';

export interface TeamFormDialogData {
  team: TeamResponse | null;
}

@Component({
  selector: 'app-team-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './team-form.component.html',
})
export class TeamFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly teamService = inject(TeamService);
  private readonly organizationService = inject(OrganizationService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly data = inject<TeamFormDialogData>(DIALOG_DATA);
  readonly dialogRef = inject(DialogRef<TeamFormComponent, boolean>);

  organizations: OrganizationResponse[] = [];
  saving = false;

  get currentOrganizationId(): string | null {
    return this.auth.user()?.organizationId ?? null;
  }

  get isOrgScoped(): boolean {
    return !!this.currentOrganizationId;
  }

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    organizationId: ['', [Validators.required]],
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
      if (!this.data.team) {
        this.form.patchValue({ organizationId: defaultOrgId });
      }
    });
    this.load();
  }

  get team(): TeamResponse | null {
    return this.data.team;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.saving = true;

    const request = {
      name: value.name ?? '',
      description: value.description || null,
    };

    const request$ = this.team
      ? this.teamService.update(this.team.id, request)
      : this.teamService.create({
          ...request,
          organizationId: this.currentOrganizationId ?? (value.organizationId ?? ''),
        });

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.toast.success(this.team ? 'Équipe mise à jour.' : 'Équipe créée.');
        this.dialogRef.close(true);
      },
      error: () => (this.saving = false),
    });
  }

  private load(): void {
    if (this.team) {
      this.form.patchValue({
        name: this.team.name,
        description: this.team.description ?? '',
        organizationId: this.team.organizationId ?? '',
      });
    } else {
      this.form.reset({
        name: '',
        description: '',
        organizationId: this.currentOrganizationId ?? (this.organizations[0]?.id ?? ''),
      });
    }
  }
}
