import { AfterViewInit, Component, ViewChild, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastService } from '../../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { ROLE_LABELS, RoleName } from '../../../../shared/models/enums';
import { ConfirmService } from '../../../../shared/services/confirm.service';
import {
  UserFormComponent,
  UserFormDialogData,
} from '../../components/user-form/user-form.component';
import { UserResponse } from '../../models/user.model';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-users-list-page',
  standalone: true,
  imports: [
    PageHeaderComponent,
    EmptyStateComponent,
    InitialsPipe,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatChipsModule,
    MatTooltipModule,
  ],
  templateUrl: './users-list.page.html',
})
export class UsersListPage implements AfterViewInit {
  private readonly userService = inject(UserService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmService);

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  readonly users = signal<UserResponse[]>([]);
  readonly dataSource = new MatTableDataSource<UserResponse>([]);
  readonly displayedColumns = ['user', 'email', 'roles', 'organization', 'actions'];
  search = '';

  constructor() {
    this.dataSource.filterPredicate = (user, filter) =>
      `${user.firstname} ${user.lastname} ${user.email}`.toLowerCase().includes(filter);
    this.load();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  load(): void {
    this.userService.findAll().subscribe((users) => {
      this.users.set(users);
      this.dataSource.data = users;
      this.dataSource.filter = this.search.trim().toLowerCase();
    });
  }

  applyFilter(value: string): void {
    this.search = value;
    this.dataSource.filter = value.trim().toLowerCase();
  }

  roleLabel(role: string): string {
    return ROLE_LABELS[role as keyof typeof ROLE_LABELS] ?? role;
  }

  openCreate(): void {
    this.openForm(null);
  }

  openEdit(user: UserResponse): void {
    this.openForm(user);
  }

  remove(user: UserResponse): void {
    this.confirm
      .delete(
        `Supprimer l'utilisateur ${user.firstname} ${user.lastname} ?`,
        'Supprimer l’utilisateur',
      )
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }
        this.userService.delete(user.userId).subscribe(() => {
          this.toast.success('Utilisateur supprimé.');
          this.load();
        });
      });
  }

  private openForm(user: UserResponse | null): void {
    this.dialog
      .open<UserFormComponent, UserFormDialogData, boolean>(UserFormComponent, {
        data: { user },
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
