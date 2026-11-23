import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { AuthService } from '../../../auth/services/auth.service';
import { PROJECT_STATUS_LABELS, ProjectStatus, RoleName } from '../../../../shared/models/enums';
import { ConfirmService } from '../../../../shared/services/confirm.service';
import { formatDate } from '../../../../shared/utils/date.utils';
import {
  ProjectFormComponent,
  ProjectFormDialogData,
} from '../../components/project-form/project-form.component';
import { ProjectResponse } from '../../models/project.model';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-projects-list-page',
  standalone: true,
  imports: [
    PageHeaderComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTooltipModule,
  ],
  templateUrl: './projects-list.page.html',
})
export class ProjectsListPage {
  private readonly projectService = inject(ProjectService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmService);
  readonly auth = inject(AuthService);

  readonly canCreateProject = computed(() =>
    this.auth.hasAnyRole([RoleName.ADMIN_SYS, RoleName.ADMIN_ORGANISATION]),
  );
  readonly canEditProject = computed(() =>
    this.auth.hasAnyRole([RoleName.ADMIN_SYS, RoleName.ADMIN_ORGANISATION, RoleName.PRODUCT_OWNER]),
  );
  readonly canDeleteProject = computed(() =>
    this.auth.hasAnyRole([RoleName.ADMIN_SYS, RoleName.ADMIN_ORGANISATION]),
  );

  readonly projects = signal<ProjectResponse[]>([]);
  readonly statuses = Object.values(ProjectStatus);
  statusFilter = '';

  readonly filteredProjects = computed(() => {
    const status = this.statusFilter;
    return status ? this.projects().filter((project) => project.status === status) : this.projects();
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.projectService.findAll().subscribe((projects) => this.projects.set(projects));
  }

  statusLabel(status: ProjectStatus): string {
    return PROJECT_STATUS_LABELS[status] ?? status;
  }

  dateLabel(value: string | null): string {
    return formatDate(value);
  }

  openCreate(): void {
    this.openForm(null);
  }

  openEdit(project: ProjectResponse): void {
    this.openForm(project);
  }

  remove(project: ProjectResponse): void {
    this.confirm
      .delete(`Supprimer le projet "${project.name}" ?`, 'Supprimer le projet')
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }
        this.projectService.delete(project.id).subscribe(() => {
          this.toast.success('Projet supprimé.');
          this.load();
        });
      });
  }

  private openForm(project: ProjectResponse | null): void {
    this.dialog
      .open<ProjectFormComponent, ProjectFormDialogData, boolean>(ProjectFormComponent, {
        data: { project },
        width: '680px',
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
