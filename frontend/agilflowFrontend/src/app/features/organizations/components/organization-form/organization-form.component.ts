import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../../../core/services/toast.service';
import { DIALOG_DATA, DialogRef } from '../../../../shared/services/dialog.service';
import { OrganizationResponse } from '../../models/organization.model';
import { OrganizationService } from '../../services/organization.service';

export interface OrganizationFormDialogData {
  organization: OrganizationResponse | null;
}

@Component({
  selector: 'app-organization-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './organization-form.component.html',
})
export class OrganizationFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly organizationService = inject(OrganizationService);
  private readonly toast = inject(ToastService);
  readonly data = inject<OrganizationFormDialogData>(DIALOG_DATA);
  readonly dialogRef = inject(DialogRef<OrganizationFormComponent, boolean>);

  saving = false;

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    email: ['', [Validators.email]],
    phone: [''],
    address: [''],
  });

  constructor() {
    this.load();
  }

  get organization(): OrganizationResponse | null {
    return this.data.organization;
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
      email: value.email || null,
      phone: value.phone || null,
      address: value.address || null,
    };

    const request$ = this.organization
      ? this.organizationService.update(this.organization.id, request)
      : this.organizationService.create(request);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.toast.success(
          this.organization ? 'Organisation mise à jour.' : 'Organisation créée.',
        );
        this.dialogRef.close(true);
      },
      error: () => (this.saving = false),
    });
  }

  private load(): void {
    if (this.organization) {
      this.form.patchValue({
        name: this.organization.name,
        description: this.organization.description ?? '',
        email: this.organization.email ?? '',
        phone: this.organization.phone ?? '',
        address: this.organization.address ?? '',
      });
    } else {
      this.form.reset({
        name: '',
        description: '',
        email: '',
        phone: '',
        address: '',
      });
    }
  }
}
