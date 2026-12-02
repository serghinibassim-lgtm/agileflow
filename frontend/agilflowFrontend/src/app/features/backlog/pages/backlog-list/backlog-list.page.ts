import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastService } from '../../../../core/services/toast.service';
import { AuthService } from '../../../auth/services/auth.service';
import { RoleName } from '../../../../shared/models/enums';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ConfirmService } from '../../../../shared/services/confirm.service';
import { DialogService } from '../../../../shared/services/dialog.service';
import { ProjectResponse } from '../../../projects/models/project.model';
import { ProjectService } from '../../../projects/services/project.service';
import {
  AcceptanceCriteriaDialogComponent,
  AcceptanceCriteriaDialogData,
} from '../../components/acceptance-criteria-dialog/acceptance-criteria-dialog.component';
import {
  BacklogFormComponent,
  BacklogFormDialogData,
} from '../../components/backlog-form/backlog-form.component';
import { AcceptanceCriterionResponse, BacklogItemResponse } from '../../models/backlog.model';
import { BacklogService } from '../../services/backlog.service';

@Component({
  selector: 'app-backlog-list-page',
  standalone: true,
  imports: [
    PageHeaderComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './backlog-list.page.html',
})
export class BacklogListPage {
  private readonly backlogService = inject(BacklogService);
  private readonly projectService = inject(ProjectService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(DialogService);
  private readonly confirm = inject(ConfirmService);
  readonly auth = inject(AuthService);

  readonly canManageBacklog = computed(() =>
    this.auth.hasAnyRole([
      RoleName.ADMIN_SYS,
      RoleName.ADMIN_ORGANISATION,
      RoleName.PRODUCT_OWNER,
    ]),
  );

  readonly items = signal<BacklogItemResponse[]>([]);
  readonly loading = signal(true);
  readonly criteria = signal<AcceptanceCriterionResponse[]>([]);
  readonly projects = signal<ProjectResponse[]>([]);
  readonly projectFilter = signal<string>(this.route.snapshot.queryParamMap.get('projectId') ?? '');

  readonly page = signal<number>(1);
  readonly pageSize = signal<number>(10);
  readonly sortField = signal<'title' | 'priority' | 'storyPoints'>('title');
  readonly sortAsc = signal<boolean>(true);

  readonly filteredItems = computed(() => {
    const filter = this.projectFilter();
    let result = this.items();
    if (filter) {
      result = result.filter((item) => item.projectId === filter);
    }

    const field = this.sortField();
    const asc = this.sortAsc();
    return [...result].sort((a, b) => {
      let va: any = a[field] ?? '';
      let vb: any = b[field] ?? '';
      if (typeof va === 'string') {
        va = va.toLowerCase();
        vb = (vb || '').toLowerCase();
      }
      if (va < vb) return asc ? -1 : 1;
      if (va > vb) return asc ? 1 : -1;
      return 0;
    });
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredItems().length / this.pageSize())),
  );

  readonly paginatedItems = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredItems().slice(start, start + this.pageSize());
  });

  constructor() {
    this.load();
    this.projectService.findAll().subscribe((projects) => this.projects.set(projects));
  }

  load(): void {
    this.loading.set(true);
    this.backlogService.findAll().subscribe({
      next: (items) => this.items.set(items),
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
    this.backlogService.findAcceptanceCriteria().subscribe((criteria) => this.criteria.set(criteria));
  }

  applyProjectFilter(projectId: string): void {
    this.projectFilter.set(projectId);
    this.page.set(1);
  }

  setSort(field: 'title' | 'priority' | 'storyPoints'): void {
    if (this.sortField() === field) {
      this.sortAsc.update((asc) => !asc);
    } else {
      this.sortField.set(field);
      this.sortAsc.set(true);
    }
  }

  criteriaCount(itemId: string): number {
    return this.criteria().filter((criterion) => criterion.backlogItemId === itemId).length;
  }

  priorityClass(priority: number | null): string {
    if (priority === null) return 'text-slate-500';
    if (priority <= 1) return 'text-red-600';
    if (priority === 2) return 'text-orange-600';
    if (priority === 3) return 'text-amber-600';
    return 'text-slate-600';
  }

  openCreate(): void {
    this.openForm(null);
  }

  openEdit(item: BacklogItemResponse): void {
    this.openForm(item);
  }

  openCriteria(item: BacklogItemResponse): void {
    this.dialog
      .open<AcceptanceCriteriaDialogComponent, AcceptanceCriteriaDialogData, boolean>(
        AcceptanceCriteriaDialogComponent,
        {
          data: { item },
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

  remove(item: BacklogItemResponse): void {
    this.confirm
      .delete(`Supprimer l'élément "${item.title}" ?`, 'Supprimer l’élément')
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }
        this.backlogService.delete(item.id).subscribe(() => {
          this.toast.success('Élément supprimé.');
          this.load();
        });
      });
  }

  private openForm(item: BacklogItemResponse | null): void {
    this.dialog
      .open<BacklogFormComponent, BacklogFormDialogData, boolean>(BacklogFormComponent, {
        data: { item },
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
