import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../features/auth/services/auth.service';
import { ROLE_LABELS, RoleName } from '../../models/enums';
import { InitialsPipe } from '../../pipes/initials.pipe';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles?: RoleName[];
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    InitialsPipe,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    MatTooltipModule,
  ],
  templateUrl: './layout.component.html',
})
export class LayoutComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly breakpoint = inject(BreakpointObserver);

  readonly isMobile = signal(false);
  readonly sidenavOpen = signal(true);

  readonly navItems: NavItem[] = [
    { label: 'Tableau de bord', icon: 'dashboard', route: '/dashboard' },
    { label: 'Projets', icon: 'folder', route: '/projects' },
    { label: 'Équipes', icon: 'groups', route: '/teams' },
    { label: 'Sprints', icon: 'directions_run', route: '/sprints' },
    { label: 'Product Backlog', icon: 'list_alt', route: '/backlog' },
    { label: 'Tâches', icon: 'task_alt', route: '/tasks' },
    {
      label: 'Utilisateurs',
      icon: 'person',
      route: '/users',
      roles: [RoleName.ADMIN_SYS, RoleName.ADMIN_ORGANISATION],
    },
    { label: 'Organisations', icon: 'business', route: '/organizations', roles: [RoleName.ADMIN_SYS] },
  ];

  readonly roleLabel = computed(() => {
    const roles = this.auth.user()?.roles ?? [];
    return roles.map((role) => ROLE_LABELS[role as RoleName] ?? role).join(', ') || 'Utilisateur';
  });

  constructor() {
    this.breakpoint.observe('(max-width: 1023px)').subscribe((result) => {
      this.isMobile.set(result.matches);
      this.sidenavOpen.set(!result.matches);
    });
  }

  canSee(item: NavItem): boolean {
    return !item.roles?.length || item.roles.some((role) => this.auth.hasRole(role));
  }

  onNavigate(): void {
    if (this.isMobile()) {
      this.sidenavOpen.set(false);
    }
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
