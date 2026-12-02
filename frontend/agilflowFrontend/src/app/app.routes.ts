import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { roleGuard } from './core/guards/role.guard';
import { LayoutComponent } from './shared/components/layout/layout.component';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/pages/register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'forbidden',
    loadComponent: () =>
      import('./features/auth/pages/forbidden/forbidden.page').then((m) => m.ForbiddenPage),
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard/dashboard.page').then((m) => m.DashboardPage),
      },
      {
        path: 'projects',
        loadComponent: () =>
          import('./features/projects/pages/projects-list/projects-list.page').then((m) => m.ProjectsListPage),
      },
      {
        path: 'teams',
        loadComponent: () =>
          import('./features/teams/pages/teams-list/teams-list.page').then((m) => m.TeamsListPage),
      },
      {
        path: 'sprints',
        loadComponent: () =>
          import('./features/sprints/pages/sprints-list/sprints-list.page').then((m) => m.SprintsListPage),
      },
      {
        path: 'backlog',
        loadComponent: () =>
          import('./features/backlog/pages/backlog-list/backlog-list.page').then((m) => m.BacklogListPage),
      },
      {
        path: 'tasks',
        loadComponent: () =>
          import('./features/tasks/pages/tasks-board/tasks-board.page').then((m) => m.TasksBoardPage),
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/reports/pages/reports-page/reports-page').then((m) => m.ReportsPage),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/pages/profile/profile.page').then((m) => m.ProfilePage),
      },
      {
        path: 'users/:id/profile',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN_SYS', 'ADMIN_ORGANISATION'] },
        loadComponent: () =>
          import('./features/profile/pages/profile/profile.page').then((m) => m.ProfilePage),
      },
      {
        path: 'users',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN_SYS', 'ADMIN_ORGANISATION'] },
        loadComponent: () =>
          import('./features/users/pages/users-list/users-list.page').then((m) => m.UsersListPage),
      },
      {
        path: 'organizations',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN_SYS'] },
        loadComponent: () =>
          import('./features/organizations/pages/organizations-list/organizations-list.page').then(
            (m) => m.OrganizationsListPage,
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
