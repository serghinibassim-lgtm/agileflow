import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastService } from '../../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { AuthService } from '../../../auth/services/auth.service';
import { RoleName, SprintStatus } from '../../../../shared/models/enums';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ConfirmService } from '../../../../shared/services/confirm.service';
import { DialogService } from '../../../../shared/services/dialog.service';
import { computeDateProgress, formatDate, isPastDate } from '../../../../shared/utils/date.utils';
import { ProjectHistoryDialogComponent, ProjectHistoryDialogData } from '../../../projects/components/project-history-dialog/project-history-dialog.component';
import { ProjectResponse } from '../../../projects/models/project.model';
import { ProjectService } from '../../../projects/services/project.service';
import {
  SprintFormComponent,
  SprintFormDialogData,
} from '../../components/sprint-form/sprint-form.component';
import {
  SprintBacklogDialogComponent,
  SprintBacklogDialogData,
} from '../../components/sprint-backlog-dialog/sprint-backlog-dialog.component';
import {
  SprintReportDialogComponent,
  SprintReportDialogData,
} from '../../components/sprint-report-dialog/sprint-report-dialog.component';
import { SprintBacklogItemResponse, SprintResponse } from '../../models/sprint.model';
import { SprintService } from '../../services/sprint.service';

@Component({
  selector: 'app-sprints-list-page',
  standalone: true,
  imports: [
    PageHeaderComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './sprints-list.page.html',
})
export class SprintsListPage {
  private readonly sprintService = inject(SprintService);
  private readonly projectService = inject(ProjectService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(DialogService);
  private readonly confirm = inject(ConfirmService);
  readonly auth = inject(AuthService);

  readonly canManageSprints = computed(() =>
    this.auth.hasAnyRole([
      RoleName.ADMIN_SYS,
      RoleName.ADMIN_ORGANISATION,
      RoleName.SCRUM_MASTER,
      RoleName.PRODUCT_OWNER,
    ]),
  );
  readonly canDeleteSprint = computed(() =>
    this.auth.hasAnyRole([
      RoleName.ADMIN_SYS,
      RoleName.ADMIN_ORGANISATION,
      RoleName.SCRUM_MASTER,
    ]),
  );

  readonly sprints = signal<SprintResponse[]>([]);
  readonly loading = signal(true);
  readonly projects = signal<ProjectResponse[]>([]);
  readonly sprintItems = signal<SprintBacklogItemResponse[]>([]);
  projectFilter = this.route.snapshot.queryParamMap.get('projectId') ?? '';

  readonly filteredSprints = computed(() => {
    const project = this.projectFilter;
    return project ? this.sprints().filter((sprint) => sprint.projectId === project) : this.sprints();
  });

  constructor() {
    this.load();
    this.projectService.findAll().subscribe((projects) => this.projects.set(projects));
  }

  load(): void {
    this.loading.set(true);
    this.sprintService.findAll().subscribe({
      next: (sprints) => this.sprints.set(sprints),
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
    this.sprintService.findSprintBacklogItems().subscribe((items) => this.sprintItems.set(items));
  }

  projectName(projectId: string | null): string {
    return this.projects().find((project) => project.id === projectId)?.name ?? 'Projet';
  }

  sprintItemCount(sprintId: string): number {
    return this.sprintItems().filter((item) => item.sprintId === sprintId).length;
  }

  dateLabel(value: string | null): string {
    return formatDate(value);
  }

  sprintProgress(sprint: SprintResponse): number | null {
    return computeDateProgress(sprint.startDate, sprint.endDate);
  }

  isSprintOverdue(sprint: SprintResponse): boolean {
    return sprint.status === SprintStatus.ACTIVE && isPastDate(sprint.endDate);
  }

  openCreate(): void {
    this.openForm(null);
  }

  openEdit(sprint: SprintResponse): void {
    this.openForm(sprint);
  }

  openSprintBacklog(sprint: SprintResponse): void {
    this.dialog
      .open<SprintBacklogDialogComponent, SprintBacklogDialogData, boolean>(
        SprintBacklogDialogComponent,
        {
          data: { sprint },
          width: '640px',
        },
      )
      .afterClosed()
      .subscribe((changed) => {
        if (changed) {
          this.load();
        }
      });
  }

  viewHistory(sprint: SprintResponse): void {
    this.sprintService.getHistory(sprint.id).subscribe((items) => {
      this.dialog.open<ProjectHistoryDialogComponent, ProjectHistoryDialogData, void>(
        ProjectHistoryDialogComponent,
        {
          data: { projectName: sprint.name, items },
          width: '520px',
        },
      );
    });
  }

  viewReport(sprint: SprintResponse): void {
    this.sprintService.getReport(sprint.id).subscribe((report) => {
      this.dialog.open<SprintReportDialogComponent, SprintReportDialogData, void>(
        SprintReportDialogComponent,
        {
          data: { report },
          width: '520px',
        },
      );
    });
  }

  remove(sprint: SprintResponse): void {
    this.confirm
      .delete(`Supprimer le sprint "${sprint.name}" ?`, 'Supprimer le sprint')
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }
        this.sprintService.delete(sprint.id).subscribe(() => {
          this.toast.success('Sprint supprimé.');
          this.load();
        });
      });
  }

  private openForm(sprint: SprintResponse | null): void {
    this.dialog
      .open<SprintFormComponent, SprintFormDialogData, boolean>(SprintFormComponent, {
        data: { sprint },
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
