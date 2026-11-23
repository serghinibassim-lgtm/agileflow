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
  templateUrl: './team-form.component.html',
})
export class TeamFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly teamService = inject(TeamService);
  private readonly organizationService = inject(OrganizationService);
  private readonly toast = inject(ToastService);
  readonly data = inject<TeamFormDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<TeamFormComponent, boolean>);

  organizations: OrganizationResponse[] = [];
  saving = false;

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    organizationId: ['', [Validators.required]],
  });

  constructor() {
    this.organizationService.findAll().subscribe((organizations) => {
      this.organizations = organizations;
      if (!this.data.team) {
        this.form.patchValue({ organizationId: organizations[0]?.id ?? '' });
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

    const request$ = this.team
      ? this.teamService.update(this.team.id, {
          name: value.name ?? '',
          description: value.description || null,
        })
      : this.teamService.create({
          name: value.name ?? '',
          description: value.description || null,
          organizationId: value.organizationId ?? '',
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
        organizationId: this.organizations[0]?.id ?? '',
      });
    }
  }
}
