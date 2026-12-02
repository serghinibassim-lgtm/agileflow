import { Component, inject, signal } from '@angular/core';
import { ToastService } from '../../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { ConfirmService } from '../../../../shared/services/confirm.service';
import { DialogService } from '../../../../shared/services/dialog.service';
import {
  OrganizationFormComponent,
  OrganizationFormDialogData,
} from '../../components/organization-form/organization-form.component';
import { OrganizationResponse } from '../../models/organization.model';
import { OrganizationService } from '../../services/organization.service';

@Component({
  selector: 'app-organizations-list-page',
  standalone: true,
  imports: [PageHeaderComponent, EmptyStateComponent],
  templateUrl: './organizations-list.page.html',
})
export class OrganizationsListPage {
  private readonly organizationService = inject(OrganizationService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(DialogService);
  private readonly confirm = inject(ConfirmService);

  readonly organizations = signal<OrganizationResponse[]>([]);
  readonly loading = signal(true);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.organizationService.findAll().subscribe({
      next: (organizations) => this.organizations.set(organizations),
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void {
    this.openForm(null);
  }

  openEdit(organization: OrganizationResponse): void {
    this.openForm(organization);
  }

  remove(organization: OrganizationResponse): void {
    this.confirm
      .delete(`Supprimer l'organisation "${organization.name}" ?`, 'Supprimer l’organisation')
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }
        this.organizationService.delete(organization.id).subscribe(() => {
          this.toast.success('Organisation supprimée.');
          this.load();
        });
      });
  }

  private openForm(organization: OrganizationResponse | null): void {
    this.dialog
      .open<OrganizationFormComponent, OrganizationFormDialogData, boolean>(OrganizationFormComponent, {
        data: { organization },
        width: '600px',
      })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.load();
        }
      });
  }
}
