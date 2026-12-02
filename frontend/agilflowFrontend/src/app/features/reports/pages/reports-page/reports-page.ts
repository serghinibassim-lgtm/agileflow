import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { BacklogItemResponse } from '../../../backlog/models/backlog.model';
import { BacklogService } from '../../../backlog/services/backlog.service';
import { ProjectResponse } from '../../../projects/models/project.model';
import { ProjectService } from '../../../projects/services/project.service';
import { SprintBacklogItemResponse, SprintResponse } from '../../../sprints/models/sprint.model';
import { SprintService } from '../../../sprints/services/sprint.service';
import { TaskResponse } from '../../../tasks/models/task.model';
import { TaskService } from '../../../tasks/services/task.service';
import { TeamResponse } from '../../../teams/models/team.model';
import { TeamService } from '../../../teams/services/team.service';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [PageHeaderComponent, ReactiveFormsModule],
  templateUrl: './reports-page.html',
})
export class ReportsPage {
  private readonly projectService = inject(ProjectService);
  private readonly teamService = inject(TeamService);
  private readonly sprintService = inject(SprintService);
  private readonly backlogService = inject(BacklogService);
  private readonly taskService = inject(TaskService);
  private readonly fb = inject(FormBuilder);

  readonly projects = signal<ProjectResponse[]>([]);
  readonly teams = signal<TeamResponse[]>([]);
  readonly sprints = signal<SprintResponse[]>([]);
  readonly sprintBacklogItems = signal<SprintBacklogItemResponse[]>([]);
  readonly backlogItems = signal<BacklogItemResponse[]>([]);
  readonly tasks = signal<TaskResponse[]>([]);

  readonly filterForm = this.fb.group({
    projectId: [''],
    startDate: [''],
    endDate: [''],
  });

  constructor() {
    forkJoin({
      projects: this.projectService.findAll().pipe(catchError(() => of([]))),
      teams: this.teamService.findAll().pipe(catchError(() => of([]))),
      sprints: this.sprintService.findAll().pipe(catchError(() => of([]))),
      sprintBacklog: this.sprintService.findSprintBacklogItems().pipe(catchError(() => of([]))),
      backlog: this.backlogService.findAll().pipe(catchError(() => of([]))),
      tasks: this.taskService.findAll().pipe(catchError(() => of([]))),
    }).subscribe(({ projects, teams, sprints, sprintBacklog, backlog, tasks }) => {
      this.projects.set(projects);
      this.teams.set(teams);
      this.sprints.set(sprints);
      this.sprintBacklogItems.set(sprintBacklog);
      this.backlogItems.set(backlog);
      this.tasks.set(tasks);
    });
  }

  readonly filteredTasks = computed(() => {
    const projectId = this.filterForm.controls.projectId.value;
    const start = this.filterForm.controls.startDate.value;
    const end = this.filterForm.controls.endDate.value;
    let sprintIdsForProject: Set<string> | null = null;
    if (projectId) {
      sprintIdsForProject = new Set(this.sprints().filter((s) => s.projectId === projectId).map((s) => s.id));
    }
    return this.tasks().filter((t) => {
      if (sprintIdsForProject) {
        const sbi = this.sprintBacklogItems().find((i) => i.id === t.sprintBacklogItemId);
        if (!sbi || !sbi.sprintId || !sprintIdsForProject.has(sbi.sprintId)) return false;
      }
      if (start && t.createdAt && t.createdAt < start) return false;
      if (end && t.createdAt && t.createdAt > end) return false;
      return true;
    });
  });

  readonly tasksByStatus = computed(() => {
    const counts: Record<string, number> = {};
    for (const t of this.filteredTasks()) {
      counts[t.status] = (counts[t.status] ?? 0) + 1;
    }
    return counts;
  });

  readonly tasksByStatusEntries = computed(() => {
    const counts = this.tasksByStatus();
    const total = this.totalTasks() || 1;
    return Object.entries(counts).map(([status, count]) => ({
      status,
      count,
      percent: Math.round((count / total) * 100),
    }));
  });

  readonly totalTasks = computed(() => this.filteredTasks().length);
  readonly doneTasks = computed(() => this.filteredTasks().filter((t) => t.status === 'DONE').length);
  readonly completionRate = computed(() => {
    const total = this.totalTasks();
    if (total === 0) return 0;
    return Math.round((this.doneTasks() / total) * 100);
  });

  readonly sprintStats = computed(() => {
    return this.sprints().map((s) => {
      const items = this.sprintBacklogItems().filter((i) => i.sprintId === s.id);
      const itemIds = new Set(items.map((i) => i.id));
      const sprintTasks = this.tasks().filter((t) => itemIds.has(t.sprintBacklogItemId ?? ''));
      const doneTasks = sprintTasks.filter((t) => t.status === 'DONE').length;
      const totalPoints = items.reduce((sum, i) => sum + (i.plannedStoryPoints ?? 0), 0);
      const completedPoints = items
        .filter((i) => {
          const tasks = sprintTasks.filter((t) => t.sprintBacklogItemId === i.id);
          return tasks.length > 0 && tasks.every((t) => t.status === 'DONE');
        })
        .reduce((sum, i) => sum + (i.plannedStoryPoints ?? 0), 0);
      return {
        name: s.name,
        totalTasks: sprintTasks.length,
        doneTasks,
        remainingTasks: sprintTasks.length - doneTasks,
        totalPoints,
        completedPoints,
      };
    });
  });

  statusBarClass(status: string): string {
    switch (status) {
      case 'TODO':
        return 'bg-slate-500';
      case 'IN_PROGRESS':
        return 'bg-blue-600';
      case 'IN_REVIEW':
        return 'bg-purple-600';
      case 'DONE':
        return 'bg-green-600';
      case 'BLOCKED':
        return 'bg-red-600';
      default:
        return 'bg-slate-500';
    }
  }

  exportCsv(): void {
    const rows = ['Titre,Statut,Priorité,Date limite'];
    for (const t of this.filteredTasks()) {
      rows.push(`"${t.title}","${t.status}","${t.priority}","${t.dueDate ?? ''}"`);
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rapport-taches.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
