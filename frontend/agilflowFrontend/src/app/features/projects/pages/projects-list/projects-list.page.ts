import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { AuthService } from '../../../auth/services/auth.service';
import { PROJECT_STATUS_LABELS, ProjectStatus, RoleName } from '../../../../shared/models/enums';
import { ConfirmService } from '../../../../shared/services/confirm.service';
import { DialogService } from '../../../../shared/services/dialog.service';
import { formatDate } from '../../../../shared/utils/date.utils';
import {
  ProjectFormComponent,
  ProjectFormDialogData,
} from '../../components/project-form/project-form.component';
import {
  ProjectHistoryDialogComponent,
  ProjectHistoryDialogData,
} from '../../components/project-history-dialog/project-history-dialog.component';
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
  ],
  templateUrl: './projects-list.page.html',
})
export class ProjectsListPage {
  private readonly projectService = inject(ProjectService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(DialogService);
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
  readonly loading = signal(true);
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
    this.loading.set(true);
    this.projectService.findAll().subscribe({
      next: (projects) => this.projects.set(projects),
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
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

  viewHistory(project: ProjectResponse): void {
    this.projectService.getHistory(project.id).subscribe((items) => {
      this.dialog.open<ProjectHistoryDialogComponent, ProjectHistoryDialogData, void>(
        ProjectHistoryDialogComponent,
        {
          data: { projectName: project.name, items },
          width: '520px',
        },
      );
    });
  }

  private openForm(project: ProjectResponse | null): void {
    this.dialog
      .open<ProjectFormComponent, ProjectFormDialogData, boolean>(ProjectFormComponent, {
        data: { project },
        width: '640px',
      })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.load();
        }
      });
  }
}
