import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastService } from '../../../../core/services/toast.service';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { AuthService } from '../../../auth/services/auth.service';
import { RoleName } from '../../../../shared/models/enums';
import { UserResponse } from '../../../users/models/user.model';
import { UserService } from '../../../users/services/user.service';
import { TeamMemberResponse, TeamResponse } from '../../models/team.model';
import { TeamService } from '../../services/team.service';

export interface TeamMembersDialogData {
  team: TeamResponse;
}

@Component({
  selector: 'app-team-members-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatDividerModule,
    MatTooltipModule,
    InitialsPipe,
  ],
  templateUrl: './team-members-dialog.component.html',
})
export class TeamMembersDialogComponent {
  private readonly teamService = inject(TeamService);
  private readonly userService = inject(UserService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);
  readonly data = inject<TeamMembersDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<TeamMembersDialogComponent, boolean>);

  readonly canManageMembers = computed(() =>
    this.auth.hasAnyRole([RoleName.ADMIN_SYS, RoleName.ADMIN_ORGANISATION, RoleName.SCRUM_MASTER]),
  );

  readonly members = signal<TeamMemberResponse[]>([]);
  readonly users = signal<UserResponse[]>([]);
  readonly memberControl = new FormControl('', { nonNullable: true });
  changed = false;

  readonly availableUsers = computed(() => {
    const existing = new Set(this.members().map((member) => member.userId));
    return this.users().filter((user) => !existing.has(user.userId));
  });

  constructor() {
    this.userService.findAll().subscribe((users) => this.users.set(users));
    this.load();
  }

  addMember(): void {
    const userId = this.memberControl.value;
    if (!userId) {
      return;
    }
    this.teamService.addMember({ teamId: this.data.team.id, userId }).subscribe(() => {
      this.toast.success('Membre ajouté à l’équipe.');
      this.memberControl.reset();
      this.changed = true;
      this.load();
    });
  }

  removeMember(member: TeamMemberResponse): void {
    this.teamService.removeMember(member.id).subscribe(() => {
      this.toast.success('Membre retiré.');
      this.changed = true;
      this.load();
    });
  }

  userName(userId: string): string {
    const user = this.users().find((item) => item.userId === userId);
    return user ? `${user.firstname} ${user.lastname}` : userId;
  }

  userEmail(userId: string): string {
    return this.users().find((item) => item.userId === userId)?.email ?? '—';
  }

  close(): void {
    this.dialogRef.close(this.changed);
  }

  private load(): void {
    this.teamService.findMembers().subscribe((members) => {
      this.members.set(members.filter((member) => member.teamId === this.data.team.id));
    });
  }
}
