import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { ToastService } from '../../../../core/services/toast.service';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { formatDate } from '../../../../shared/utils/date.utils';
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

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    PageHeaderComponent,
    StatusBadgeComponent,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatBadgeModule,
    MatFormFieldModule,
    MatInputModule,
    MatTimepickerModule,
    MatTooltipModule,
  ],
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

  readonly projects = signal<ProjectResponse[]>([]);
  readonly tasks = signal<TaskResponse[]>([]);
  readonly teams = signal<TeamResponse[]>([]);
  readonly sprints = signal<SprintResponse[]>([]);
  readonly backlogItems = signal<BacklogItemResponse[]>([]);

  readonly recentProjects = computed(() => this.projects().slice(-5).reverse());
  readonly recentTasks = computed(() => this.tasks().slice(-5).reverse());

  readonly standupForm = this.fb.group({
    time: [this.loadStandupTime() as Date | null],
  });

  readonly stats = computed(() => [
    { label: 'Projets', value: this.projects().length, hint: 'Projets suivis', icon: 'folder' },
    { label: 'Équipes', value: this.teams().length, hint: 'Équipes actives', icon: 'groups' },
    { label: 'Sprints', value: this.sprints().length, hint: 'Sprints planifiés', icon: 'directions_run' },
    { label: 'Backlog', value: this.backlogItems().length, hint: 'Éléments au backlog', icon: 'list_alt' },
    { label: 'Tâches', value: this.tasks().length, hint: 'Tâches au total', icon: 'task_alt' },
  ]);

  readonly quickActions = [
    { icon: 'add', label: 'Créer un projet', description: 'Lancez un nouveau projet Agile.', route: '/projects' },
    { icon: 'list_alt', label: 'Gérer le backlog', description: 'Priorisez les besoins du produit.', route: '/backlog' },
    { icon: 'task_alt', label: 'Suivre les tâches', description: 'Visualisez le board Kanban.', route: '/tasks' },
  ];

  get standupLabel(): string {
    const value = this.standupForm.controls.time.value;
    return value
      ? new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(value)
      : 'Non défini';
  }

  constructor() {
    forkJoin({
      projects: this.projectService.findAll().pipe(catchError(() => of([]))),
      teams: this.teamService.findAll().pipe(catchError(() => of([]))),
      sprints: this.sprintService.findAll().pipe(catchError(() => of([]))),
      backlog: this.backlogService.findAll().pipe(catchError(() => of([]))),
      tasks: this.taskService.findAll().pipe(catchError(() => of([]))),
    }).subscribe(({ projects, teams, sprints, backlog, tasks }) => {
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

  saveStandup(): void {
    const value = this.standupForm.controls.time.value;
    if (!value) {
      return;
    }
    localStorage.setItem(STANDUP_STORAGE_KEY, value.toISOString());
    this.toast.success(`Daily standup enregistré à ${this.standupLabel}.`);
  }

  private loadStandupTime(): Date {
    const stored = localStorage.getItem(STANDUP_STORAGE_KEY);
    if (stored) {
      const parsed = new Date(stored);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    const fallback = new Date();
    fallback.setHours(9, 30, 0, 0);
    return fallback;
  }
}
