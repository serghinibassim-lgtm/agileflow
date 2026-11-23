import { AfterViewInit, Component, ViewChild, computed, inject, signal } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute } from '@angular/router';
import { ToastService } from '../../../../core/services/toast.service';
import { AuthService } from '../../../auth/services/auth.service';
import { RoleName } from '../../../../shared/models/enums';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ConfirmService } from '../../../../shared/services/confirm.service';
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
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatBadgeModule,
    MatTooltipModule,
  ],
  templateUrl: './backlog-list.page.html',
})
export class BacklogListPage implements AfterViewInit {
  private readonly backlogService = inject(BacklogService);
  private readonly projectService = inject(ProjectService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmService);
  readonly auth = inject(AuthService);

  readonly canManageBacklog = computed(() =>
    this.auth.hasAnyRole([
      RoleName.ADMIN_SYS,
      RoleName.ADMIN_ORGANISATION,
      RoleName.PRODUCT_OWNER,
    ]),
  );

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  readonly items = signal<BacklogItemResponse[]>([]);
  readonly criteria = signal<AcceptanceCriterionResponse[]>([]);
  readonly projects = signal<ProjectResponse[]>([]);
  readonly dataSource = new MatTableDataSource<BacklogItemResponse>([]);
  readonly displayedColumns = [
    'title',
    'type',
    'status',
    'priority',
    'storyPoints',
    'criteria',
    'actions',
  ];
  projectFilter = this.route.snapshot.queryParamMap.get('projectId') ?? '';

  constructor() {
    this.dataSource.filterPredicate = (item, filter) => !filter || item.projectId === filter;
    this.load();
    this.projectService.findAll().subscribe((projects) => this.projects.set(projects));
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  load(): void {
    this.backlogService.findAll().subscribe((items) => {
      this.items.set(items);
      this.dataSource.data = items;
      this.dataSource.filter = this.projectFilter;
    });
    this.backlogService.findAcceptanceCriteria().subscribe((criteria) => this.criteria.set(criteria));
  }

  applyProjectFilter(projectId: string): void {
    this.projectFilter = projectId;
    this.dataSource.filter = projectId;
  }

  criteriaCount(itemId: string): number {
    return this.criteria().filter((criterion) => criterion.backlogItemId === itemId).length;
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
          width: '620px',
          maxWidth: '95vw',
          autoFocus: 'first-tabbable',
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
