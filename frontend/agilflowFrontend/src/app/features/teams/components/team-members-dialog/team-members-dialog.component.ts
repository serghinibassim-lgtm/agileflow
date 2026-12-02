import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ToastService } from '../../../../core/services/toast.service';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { AuthService } from '../../../auth/services/auth.service';
import { RoleName } from '../../../../shared/models/enums';
import { DIALOG_DATA, DialogRef } from '../../../../shared/services/dialog.service';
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
  imports: [ReactiveFormsModule, InitialsPipe],
  templateUrl: './team-members-dialog.component.html',
})
export class TeamMembersDialogComponent {
  private readonly teamService = inject(TeamService);
  private readonly userService = inject(UserService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);
  readonly data = inject<TeamMembersDialogData>(DIALOG_DATA);
  readonly dialogRef = inject(DialogRef<TeamMembersDialogComponent, boolean>);

  readonly canManageMembers = computed(() =>
    this.auth.hasAnyRole([RoleName.ADMIN_SYS, RoleName.ADMIN_ORGANISATION, RoleName.SCRUM_MASTER]),
  );

  readonly members = signal<TeamMemberResponse[]>([]);
  readonly users = signal<UserResponse[]>([]);
  readonly memberControl = new FormControl('', { nonNullable: true });
  readonly responsibilityControl = new FormControl('', { nonNullable: true });
  readonly responsibilities = ['Scrum Master', 'Product Owner', 'Développeur', 'Testeur', 'Designer'];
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
    const responsibility = this.responsibilityControl.value || null;
    this.teamService.addMember({ teamId: this.data.team.id, userId, responsibility }).subscribe(() => {
      this.toast.success('Membre ajouté à l’équipe.');
      this.memberControl.reset();
      this.responsibilityControl.reset();
      this.changed = true;
      this.load();
    });
  }

  updateResponsibility(member: TeamMemberResponse, responsibility: string): void {
    this.teamService.updateMember(member.id, { responsibility }).subscribe(() => {
      this.toast.success('Responsabilité mise à jour.');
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

  userPhoto(userId: string): string | null {
    return this.users().find((item) => item.userId === userId)?.profilePhoto ?? null;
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
