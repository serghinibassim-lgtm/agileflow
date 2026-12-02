import {
  Component,
  DestroyRef,
  HostListener,
  OnInit,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../../features/auth/services/auth.service';
import { UserService } from '../../../features/users/services/user.service';
import { ROLE_LABELS, RoleName } from '../../models/enums';
import { InitialsPipe } from '../../pipes/initials.pipe';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  section: 'workspace' | 'admin';
  roles?: RoleName[];
}

const SIDEBAR_STORAGE_KEY = 'agileflow.sidebarCollapsed';
const MD_BREAKPOINT = 768;

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, InitialsPipe],
  templateUrl: './layout.component.html',
})
export class LayoutComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly destroyRef = inject(DestroyRef);

  readonly mobileMenuOpen = signal(false);
  readonly sidebarCollapsed = signal(this.loadSidebarCollapsed());
  readonly currentUrl = signal(this.router.url);
  readonly profilePhoto = signal<string | null>(null);

  readonly navItems: NavItem[] = [
    { label: 'Tableau de bord', icon: 'dashboard', route: '/dashboard', section: 'workspace' },
    { label: 'Projets', icon: 'folder', route: '/projects', section: 'workspace' },
    { label: 'Équipes', icon: 'groups', route: '/teams', section: 'workspace' },
    { label: 'Sprints', icon: 'directions_run', route: '/sprints', section: 'workspace' },
    { label: 'Backlog', icon: 'list_alt', route: '/backlog', section: 'workspace' },
    { label: 'Kanban Tâches', icon: 'view_kanban', route: '/tasks', section: 'workspace' },
    { label: 'Rapports', icon: 'bar_chart', route: '/reports', section: 'workspace' },
    { label: 'Mon profil', icon: 'person', route: '/profile', section: 'workspace' },
    {
      label: 'Utilisateurs',
      icon: 'manage_accounts',
      route: '/users',
      section: 'admin',
      roles: [RoleName.ADMIN_SYS, RoleName.ADMIN_ORGANISATION],
    },
    {
      label: 'Organisations',
      icon: 'business',
      route: '/organizations',
      section: 'admin',
      roles: [RoleName.ADMIN_SYS],
    },
  ];

  readonly visibleWorkspaceItems = computed(() =>
    this.navItems.filter((item) => item.section === 'workspace' && this.canSee(item)),
  );

  readonly visibleAdminItems = computed(() =>
    this.navItems.filter((item) => item.section === 'admin' && this.canSee(item)),
  );

  readonly currentSectionLabel = computed(() => {
    const path = this.currentUrl().split('?')[0];
    const match = this.navItems.find((item) => path.startsWith(item.route));
    return match?.label ?? 'Espace de travail';
  });

  readonly roleLabel = computed(() => {
    const roles = this.auth.user()?.roles ?? [];
    return roles.map((role) => ROLE_LABELS[role as RoleName] ?? role).join(', ') || 'Utilisateur';
  });

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        this.currentUrl.set(event.urlAfterRedirects);
        this.mobileMenuOpen.set(false);
      });

    // Bloque le scroll de l'arrière-plan uniquement quand le tiroir mobile est ouvert
    effect(() => {
      if (typeof document === 'undefined') return;
      const isMobile = typeof window !== 'undefined' && window.innerWidth < MD_BREAKPOINT;
      document.body.style.overflow = this.mobileMenuOpen() && isMobile ? 'hidden' : '';
    });

    this.destroyRef.onDestroy(() => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
    });
  }

  ngOnInit(): void {
    this.userService
      .getCurrentUser()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (u) => this.profilePhoto.set(u.profilePhoto ?? null),
        error: () => {},
      });
  }

  @HostListener('window:resize')
  onResize(): void {
    // Ferme automatiquement le menu mobile si l'écran passe en mode PC/tablette (>= 768px)
    if (typeof window !== 'undefined' && window.innerWidth >= MD_BREAKPOINT && this.mobileMenuOpen()) {
      this.mobileMenuOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.mobileMenuOpen()) {
      this.mobileMenuOpen.set(false);
    }
  }

  canSee(item: NavItem): boolean {
    if (this.auth.hasRole(RoleName.ADMIN_SYS) && item.route !== '/organizations') {
      return false;
    }
    return !item.roles?.length || item.roles.some((role) => this.auth.hasRole(role));
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((collapsed) => {
      const next = !collapsed;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {}
      return next;
    });
  }

  openMobileMenu(): void {
    this.mobileMenuOpen.set(true);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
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

  private loadSidebarCollapsed(): boolean {
    try {
      const stored = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (stored !== null) {
        return stored === 'true';
      }
      return typeof window !== 'undefined'
        ? window.innerWidth >= MD_BREAKPOINT && window.innerWidth < 1024
        : false;
    } catch {
      return false;
    }
  }
}
