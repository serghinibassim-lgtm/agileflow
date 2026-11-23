import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { ToastService } from '../../../../core/services/toast.service';
import { ROLE_LABELS, RoleName } from '../../../../shared/models/enums';
import { OrganizationResponse } from '../../../organizations/models/organization.model';
import { OrganizationService } from '../../../organizations/services/organization.service';
import { RoleResponse } from '../../models/role.model';
import { UserResponse } from '../../models/user.model';
import { RoleService } from '../../services/role.service';
import { UserService } from '../../services/user.service';

export interface UserFormDialogData {
  user: UserResponse | null;
}

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './user-form.component.html',
})
export class UserFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly organizationService = inject(OrganizationService);
  private readonly toast = inject(ToastService);
  readonly data = inject<UserFormDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<UserFormComponent, boolean>);

  organizations: OrganizationResponse[] = [];
  roles: RoleResponse[] = [];
  selectedRoleIds = new Set<string>();
  saving = false;

  readonly form = this.fb.group({
    firstname: ['', [Validators.required]],
    lastname: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    organizationId: [''],
  });

  constructor() {
    this.organizationService.findAll().subscribe((organizations) => (this.organizations = organizations));
    this.roleService.findAll().subscribe((roles) => {
      this.roles = roles;
      this.applySelectedRoles();
    });
    this.load();
  }

  get user(): UserResponse | null {
    return this.data.user;
  }

  roleLabel(role: RoleName): string {
    return ROLE_LABELS[role] ?? role;
  }

  toggleRole(roleId: string, checked: boolean): void {
    if (checked) {
      this.selectedRoleIds.add(roleId);
    } else {
      this.selectedRoleIds.delete(roleId);
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const roleIds = [...this.selectedRoleIds];
    this.saving = true;

    const request$ = this.user
      ? this.userService.update(this.user.userId, {
          firstname: value.firstname ?? '',
          lastname: value.lastname ?? '',
          email: value.email ?? '',
          organizationId: value.organizationId || null,
          roleIds,
        })
      : this.userService.create({
          firstname: value.firstname ?? '',
          lastname: value.lastname ?? '',
          email: value.email ?? '',
          password: value.password ?? '',
          organizationId: value.organizationId || null,
          roleIds,
        });

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.toast.success(this.user ? 'Utilisateur mis à jour.' : 'Utilisateur créé.');
        this.dialogRef.close(true);
      },
      error: () => (this.saving = false),
    });
  }

  private load(): void {
    if (this.user) {
      this.form.patchValue({
        firstname: this.user.firstname,
        lastname: this.user.lastname,
        email: this.user.email,
        password: '',
        organizationId: this.user.organizationId ?? '',
      });
      this.form.controls.password.clearValidators();
      this.form.controls.password.updateValueAndValidity();
    } else {
      this.form.reset({ firstname: '', lastname: '', email: '', password: '', organizationId: '' });
      this.form.controls.password.setValidators([Validators.required, Validators.minLength(4)]);
      this.form.controls.password.updateValueAndValidity();
    }
    this.applySelectedRoles();
  }

  private applySelectedRoles(): void {
    this.selectedRoleIds = new Set(
      this.roles
        .filter((role) => this.user?.roles?.includes(role.role))
        .map((role) => role.roleId),
    );
  }
}
