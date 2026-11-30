import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../features/auth/services/auth.service';
import { ROLE_LABELS, RoleName } from '../../models/enums';
import { InitialsPipe } from '../../pipes/initials.pipe';

interface NavItem {
  label: string;
  icon?: string;
  route: string;
  roles?: RoleName[];
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, InitialsPipe],
  templateUrl: './layout.component.html',
})
export class LayoutComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly navItems: NavItem[] = [
    { label: 'Tableau de bord', route: '/dashboard' },
    { label: 'Projets', route: '/projects' },
    { label: 'Équipes', route: '/teams' },
    { label: 'Sprints', route: '/sprints' },
    { label: 'Backlog', route: '/backlog' },
    { label: 'Tâches', route: '/tasks' },
    { label: 'Rapports', route: '/reports' },
    {
      label: 'Utilisateurs',
      route: '/users',
      roles: [RoleName.ADMIN_SYS, RoleName.ADMIN_ORGANISATION],
    },
    {
      label: 'Organisations',
      route: '/organizations',
      roles: [RoleName.ADMIN_SYS],
    },
  ];

  readonly roleLabel = computed(() => {
    const roles = this.auth.user()?.roles ?? [];
    return roles.map((role) => ROLE_LABELS[role as RoleName] ?? role).join(', ') || 'Utilisateur';
  });

  canSee(item: NavItem): boolean {
    if (this.auth.hasRole(RoleName.ADMIN_SYS) && item.route !== '/organizations') {
      return false;
    }
    return !item.roles?.length || item.roles.some((role) => this.auth.hasRole(role));
  }

  logout(): void {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        this.auth.logoutLocally();
        this.router.navigate(['/login']);
      },
    });
  }
}
