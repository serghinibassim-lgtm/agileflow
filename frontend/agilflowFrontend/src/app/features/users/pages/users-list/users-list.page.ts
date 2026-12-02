import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { ROLE_LABELS, RoleName } from '../../../../shared/models/enums';
import { ConfirmService } from '../../../../shared/services/confirm.service';
import { DialogService } from '../../../../shared/services/dialog.service';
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
    RouterLink,
  ],
  templateUrl: './users-list.page.html',
})
export class UsersListPage {
  private readonly userService = inject(UserService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(DialogService);
  private readonly confirm = inject(ConfirmService);

  readonly users = signal<UserResponse[]>([]);
  readonly loading = signal(true);
  readonly search = signal<string>('');
  readonly page = signal<number>(1);
  readonly pageSize = signal<number>(10);

  readonly filteredUsers = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) {
      return this.users();
    }
    return this.users().filter((user) =>
      `${user.firstname} ${user.lastname} ${user.email} ${user.organizationId || ''}`
        .toLowerCase()
        .includes(q),
    );
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredUsers().length / this.pageSize())),
  );

  readonly paginatedUsers = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredUsers().slice(start, start + this.pageSize());
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.userService.findAll().subscribe({
      next: (users) => this.users.set(users),
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }

  applyFilter(value: string): void {
    this.search.set(value);
    this.page.set(1);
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
