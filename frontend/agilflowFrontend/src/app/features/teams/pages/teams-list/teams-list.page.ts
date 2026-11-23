import { Component, computed, inject, signal } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastService } from '../../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { ConfirmService } from '../../../../shared/services/confirm.service';
import { AuthService } from '../../../auth/services/auth.service';
import { RoleName } from '../../../../shared/models/enums';
import { UserResponse } from '../../../users/models/user.model';
import { UserService } from '../../../users/services/user.service';
import {
  TeamFormComponent,
  TeamFormDialogData,
} from '../../components/team-form/team-form.component';
import {
  TeamMembersDialogComponent,
  TeamMembersDialogData,
} from '../../components/team-members-dialog/team-members-dialog.component';
import { TeamMemberResponse, TeamResponse } from '../../models/team.model';
import { TeamService } from '../../services/team.service';

@Component({
  selector: 'app-teams-list-page',
  standalone: true,
  imports: [
    PageHeaderComponent,
    EmptyStateComponent,
    InitialsPipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatChipsModule,
    MatBadgeModule,
    MatTooltipModule,
  ],
  templateUrl: './teams-list.page.html',
})
export class TeamsListPage {
  private readonly teamService = inject(TeamService);
  private readonly userService = inject(UserService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmService);
  readonly auth = inject(AuthService);

  readonly canManageTeams = computed(() =>
    this.auth.hasAnyRole([RoleName.ADMIN_SYS, RoleName.ADMIN_ORGANISATION, RoleName.SCRUM_MASTER]),
  );
  readonly canDeleteTeam = computed(() =>
    this.auth.hasAnyRole([RoleName.ADMIN_SYS, RoleName.ADMIN_ORGANISATION]),
  );

  readonly teams = signal<TeamResponse[]>([]);
  readonly members = signal<TeamMemberResponse[]>([]);
  readonly users = signal<UserResponse[]>([]);

  constructor() {
    this.load();
    this.userService.findAll().subscribe((users) => this.users.set(users));
  }

  load(): void {
    this.teamService.findAll().subscribe((teams) => this.teams.set(teams));
    this.teamService.findMembers().subscribe((members) => this.members.set(members));
  }

  memberCount(teamId: string): number {
    return this.membersOf(teamId).length;
  }

  membersOf(teamId: string): TeamMemberResponse[] {
    return this.members().filter((member) => member.teamId === teamId);
  }

  userName(userId: string): string {
    const user = this.users().find((item) => item.userId === userId);
    return user ? `${user.firstname} ${user.lastname}` : userId;
  }

  openCreate(): void {
    this.openForm(null);
  }

  openEdit(team: TeamResponse): void {
    this.openForm(team);
  }

  openMembers(team: TeamResponse): void {
    this.dialog
      .open<TeamMembersDialogComponent, TeamMembersDialogData, boolean>(TeamMembersDialogComponent, {
        data: { team },
        width: '620px',
        maxWidth: '95vw',
        autoFocus: 'first-tabbable',
      })
      .afterClosed()
      .subscribe((changed) => {
        if (changed) {
          this.load();
        }
      });
  }

  remove(team: TeamResponse): void {
    this.confirm
      .delete(`Supprimer l'équipe "${team.name}" ?`, 'Supprimer l’équipe')
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }
        this.teamService.delete(team.id).subscribe(() => {
          this.toast.success('Équipe supprimée.');
          this.load();
        });
      });
  }

  private openForm(team: TeamResponse | null): void {
    this.dialog
      .open<TeamFormComponent, TeamFormDialogData, boolean>(TeamFormComponent, {
        data: { team },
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
