import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../../../core/services/toast.service';
import { AuthService } from '../../../auth/services/auth.service';
import { ROLE_LABELS, RoleName } from '../../../../shared/models/enums';
import { DIALOG_DATA, DialogRef } from '../../../../shared/services/dialog.service';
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
  imports: [ReactiveFormsModule],
  templateUrl: './user-form.component.html',
})
export class UserFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly organizationService = inject(OrganizationService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly data = inject<UserFormDialogData>(DIALOG_DATA);
  readonly dialogRef = inject(DialogRef<UserFormComponent, boolean>);

  organizations: OrganizationResponse[] = [];
  roles: RoleResponse[] = [];
  selectedRoleIds = new Set<string>();
  saving = false;

  get currentOrganizationId(): string | null {
    return this.auth.user()?.organizationId ?? null;
  }

  get isOrgScoped(): boolean {
    return !!this.currentOrganizationId;
  }

  readonly form = this.fb.group({
    firstname: ['', [Validators.required]],
    lastname: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    organizationId: [''],
  });

  constructor() {
    this.organizationService.findAll().subscribe((organizations) => {
      if (this.isOrgScoped) {
        this.organizations = organizations.filter((o) => o.id === this.currentOrganizationId);
      } else {
        this.organizations = organizations;
      }
    });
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

  toggleRole(roleId: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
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
          organizationId: this.currentOrganizationId ?? (value.organizationId || null),
          roleIds,
        })
      : this.userService.create({
          firstname: value.firstname ?? '',
          lastname: value.lastname ?? '',
          email: value.email ?? '',
          password: value.password ?? '',
          organizationId: this.currentOrganizationId ?? (value.organizationId || null),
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
      this.form.reset({
        firstname: '',
        lastname: '',
        email: '',
        password: '',
        organizationId: this.currentOrganizationId ?? '',
      });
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
