import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, finalize, forkJoin, of } from 'rxjs';
import { ToastService } from '../../../../core/services/toast.service';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ProjectStatus, SprintStatus, TaskStatus } from '../../../../shared/models/enums';
import { computeDateProgress, formatDate, isPastDate } from '../../../../shared/utils/date.utils';
import { BacklogItemResponse } from '../../../backlog/models/backlog.model';
import { BacklogService } from '../../../backlog/services/backlog.service';
import { ProjectResponse } from '../../../projects/models/project.model';
import { ProjectService } from '../../../projects/services/project.service';
import { SprintResponse } from '../../../sprints/models/sprint.model';
import { SprintService } from '../../../sprints/services/sprint.service';
import { TaskResponse } from '../../../tasks/models/task.model';
import { TaskService } from '../../../tasks/services/task.service';
import { TeamResponse } from '../../../teams/models/team.model';
import { TeamService } from '../../../teams/services/team.service';

const STANDUP_STORAGE_KEY = 'agileflow.standupTime';

interface DashboardStatCard {
  label: string;
  value: number;
  hint: string;
  icon: string;
  iconBg: string;
  iconText: string;
  accentBorder?: string;
}

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [PageHeaderComponent, StatusBadgeComponent, RouterLink, ReactiveFormsModule],
  templateUrl: './dashboard.page.html',
})
export class DashboardPage {
  private readonly projectService = inject(ProjectService);
  private readonly teamService = inject(TeamService);
  private readonly sprintService = inject(SprintService);
  private readonly backlogService = inject(BacklogService);
  private readonly taskService = inject(TaskService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly projects = signal<ProjectResponse[]>([]);
  readonly tasks = signal<TaskResponse[]>([]);
  readonly teams = signal<TeamResponse[]>([]);
  readonly sprints = signal<SprintResponse[]>([]);
  readonly backlogItems = signal<BacklogItemResponse[]>([]);

  readonly recentProjects = computed(() => this.projects().slice(-5).reverse());
  readonly recentTasks = computed(() => this.tasks().slice(-5).reverse());

  readonly activeProjectsCount = computed(
    () => this.projects().filter((p) => p.status === ProjectStatus.ACTIVE).length,
  );
  readonly completedProjectsCount = computed(
    () => this.projects().filter((p) => p.status === ProjectStatus.COMPLETED).length,
  );
  readonly projectCompletionRate = computed(() => {
    const relevant = this.projects().filter((p) => p.status !== ProjectStatus.CANCELLED);
    if (!relevant.length) {
      return 0;
    }
    return Math.round((this.completedProjectsCount() / relevant.length) * 100);
  });

  readonly todoTasksCount = computed(
    () => this.tasks().filter((t) => t.status === TaskStatus.TODO).length,
  );
  readonly inProgressTasksCount = computed(
    () => this.tasks().filter((t) => t.status === TaskStatus.IN_PROGRESS).length,
  );
  readonly inReviewTasksCount = computed(
    () => this.tasks().filter((t) => t.status === TaskStatus.IN_REVIEW).length,
  );
  readonly doneTasksCount = computed(
    () => this.tasks().filter((t) => t.status === TaskStatus.DONE).length,
  );
  readonly blockedTasksCount = computed(
    () => this.tasks().filter((t) => t.status === TaskStatus.BLOCKED).length,
  );

  readonly taskCompletionRate = computed(() => {
    const total = this.tasks().length;
    return total ? Math.round((this.doneTasksCount() / total) * 100) : 0;
  });

  readonly activeSprints = computed(() =>
    this.sprints().filter((s) => s.status === SprintStatus.ACTIVE),
  );
  readonly plannedSprintsCount = computed(
    () => this.sprints().filter((s) => s.status === SprintStatus.PLANNED).length,
  );
  readonly completedSprintsCount = computed(
    () => this.sprints().filter((s) => s.status === SprintStatus.COMPLETED).length,
  );

  readonly taskBreakdown = computed(() => {
    const total = this.tasks().length;
    const rows = [
      {
        label: 'À faire',
        count: this.todoTasksCount(),
        barClass: 'bg-slate-500',
        dotClass: 'bg-slate-500',
      },
      {
        label: 'En cours',
        count: this.inProgressTasksCount(),
        barClass: 'bg-blue-600',
        dotClass: 'bg-blue-600',
      },
      {
        label: 'En revue',
        count: this.inReviewTasksCount(),
        barClass: 'bg-purple-600',
        dotClass: 'bg-purple-600',
      },
      {
        label: 'Terminées',
        count: this.doneTasksCount(),
        barClass: 'bg-green-600',
        dotClass: 'bg-green-600',
      },
      {
        label: 'Bloquées',
        count: this.blockedTasksCount(),
        barClass: 'bg-red-600',
        dotClass: 'bg-red-600',
      },
    ];
    return rows.map((row) => ({
      ...row,
      percent: total ? Math.round((row.count / total) * 100) : 0,
    }));
  });

  readonly stats = computed<DashboardStatCard[]>(() => {
    const blocked = this.blockedTasksCount();
    return [
      {
        label: 'Projets',
        value: this.projects().length,
        hint: `${this.activeProjectsCount()} actif(s) · ${this.completedProjectsCount()} terminé(s)`,
        icon: 'folder',
        iconBg: 'bg-indigo-50 border-indigo-200',
        iconText: 'text-indigo-600',
      },
      {
        label: 'Tâches terminées',
        value: this.doneTasksCount(),
        hint: `sur ${this.tasks().length} tâche(s) (${this.taskCompletionRate()}%)`,
        icon: 'task_alt',
        iconBg: 'bg-green-50 border-green-200',
        iconText: 'text-green-600',
      },
      {
        label: 'Tâches en cours',
        value: this.inProgressTasksCount(),
        hint: `${this.inReviewTasksCount()} en revue · ${this.todoTasksCount()} à faire`,
        icon: 'pending_actions',
        iconBg: 'bg-blue-50 border-blue-200',
        iconText: 'text-blue-600',
      },
      {
        label: 'Tâches bloquées',
        value: blocked,
        hint: blocked > 0 ? 'Attention requise sur le board' : 'Aucun blocage signalé',
        icon: 'block',
        iconBg: blocked > 0 ? 'bg-red-50 border-red-200' : 'bg-slate-100 border-slate-200',
        iconText: blocked > 0 ? 'text-red-600' : 'text-slate-600',
        accentBorder: blocked > 0 ? 'border-red-200' : undefined,
      },
    ];
  });

  readonly standupForm = this.fb.group({
    time: [this.loadStandupTime()],
  });

  readonly quickActions = [
    {
      icon: 'folder_open',
      label: 'Gérer les projets',
      description: 'Pilotez le cycle de vie et les équipes de vos projets.',
      route: '/projects',
    },
    {
      icon: 'list_alt',
      label: 'Prioriser le backlog',
      description: 'Organisez les user stories et critères d\'acceptation.',
      route: '/backlog',
    },
    {
      icon: 'view_kanban',
      label: 'Ouvrir le board Kanban',
      description: 'Suivez les tâches en cours, en revue et bloquées.',
      route: '/tasks',
    },
  ];

  get standupLabel(): string {
    const value = this.standupForm.controls.time.value;
    return value || '09:30';
  }

  constructor() {
    forkJoin({
      projects: this.projectService.findAll().pipe(catchError(() => of([]))),
      teams: this.teamService.findAll().pipe(catchError(() => of([]))),
      sprints: this.sprintService.findAll().pipe(catchError(() => of([]))),
      backlog: this.backlogService.findAll().pipe(catchError(() => of([]))),
      tasks: this.taskService.findAll().pipe(catchError(() => of([]))),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe(({ projects, teams, sprints, backlog, tasks }) => {
        this.projects.set(projects);
        this.teams.set(teams);
        this.sprints.set(sprints);
        this.backlogItems.set(backlog);
        this.tasks.set(tasks);
      });
  }

  dateLabel(value: string | null): string {
    return formatDate(value);
  }

  projectName(projectId: string | null): string {
    if (!projectId) {
      return 'Projet';
    }
    return this.projects().find((p) => p.id === projectId)?.name ?? 'Projet';
  }

  sprintProgress(sprint: SprintResponse): number | null {
    return computeDateProgress(sprint.startDate, sprint.endDate);
  }

  isSprintOverdue(sprint: SprintResponse): boolean {
    return sprint.status === SprintStatus.ACTIVE && isPastDate(sprint.endDate);
  }

  saveStandup(): void {
    const value = this.standupForm.controls.time.value;
    if (!value) {
      return;
    }
    localStorage.setItem(STANDUP_STORAGE_KEY, value);
    this.toast.success(`Daily standup enregistré à ${value}.`);
  }

  private loadStandupTime(): string {
    const stored = localStorage.getItem(STANDUP_STORAGE_KEY);
    if (stored) {
      if (stored.includes('T')) {
        const parsed = new Date(stored);
        if (!Number.isNaN(parsed.getTime())) {
          return `${String(parsed.getHours()).padStart(2, '0')}:${String(parsed.getMinutes()).padStart(2, '0')}`;
        }
      }
      return stored;
    }
    return '09:30';
  }
}
