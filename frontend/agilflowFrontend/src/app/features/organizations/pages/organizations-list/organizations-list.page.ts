import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastService } from '../../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { ConfirmService } from '../../../../shared/services/confirm.service';
import {
  OrganizationFormComponent,
  OrganizationFormDialogData,
} from '../../components/organization-form/organization-form.component';
import { OrganizationResponse } from '../../models/organization.model';
import { OrganizationService } from '../../services/organization.service';

@Component({
  selector: 'app-organizations-list-page',
  standalone: true,
  imports: [
    PageHeaderComponent,
    EmptyStateComponent,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule,
    MatTooltipModule,
  ],
  templateUrl: './organizations-list.page.html',
})
export class OrganizationsListPage {
  private readonly organizationService = inject(OrganizationService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmService);

  readonly organizations = signal<OrganizationResponse[]>([]);

  constructor() {
    this.load();
  }

  load(): void {
    this.organizationService.findAll().subscribe((organizations) => this.organizations.set(organizations));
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
        width: '620px',
        maxWidth: '95vw',
        autoFocus: 'first-tabbable',
      })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.load();
        }
      });
  }
}
