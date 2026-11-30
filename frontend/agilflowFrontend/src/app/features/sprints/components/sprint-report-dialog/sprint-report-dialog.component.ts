import { Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '../../../../shared/services/dialog.service';
import { SprintReportResponse } from '../../models/sprint.model';

export interface SprintReportDialogData {
  report: SprintReportResponse;
}

@Component({
  selector: 'app-sprint-report-dialog',
  standalone: true,
  template: `
    <div class="p-6 space-y-3 max-h-[70vh] overflow-y-auto">
      <h2 class="text-base font-bold text-slate-900">Rapport – {{ data.report.sprintName }}</h2>
      <div class="grid grid-cols-2 gap-2 text-xs">
        <div><span class="font-semibold">Objectif :</span> {{ data.report.goal || '—' }}</div>
        <div><span class="font-semibold">Équipe :</span> {{ data.report.teamName || '—' }}</div>
        <div><span class="font-semibold">Début :</span> {{ data.report.startDate }}</div>
        <div><span class="font-semibold">Fin :</span> {{ data.report.endDate }}</div>
        <div><span class="font-semibold">Statut :</span> {{ data.report.status }}</div>
        <div><span class="font-semibold">Tâches :</span> {{ data.report.totalTasks }}</div>
        <div><span class="font-semibold">À faire :</span> {{ data.report.todoTasks }}</div>
        <div><span class="font-semibold">En cours :</span> {{ data.report.inProgressTasks }}</div>
        <div><span class="font-semibold">En revue :</span> {{ data.report.inReviewTasks }}</div>
        <div><span class="font-semibold">Terminées :</span> {{ data.report.doneTasks }}</div>
        <div><span class="font-semibold">Bloquées :</span> {{ data.report.blockedTasks }}</div>
        <div><span class="font-semibold">Points planifiés :</span> {{ data.report.plannedStoryPoints }}</div>
        <div><span class="font-semibold">Points terminés :</span> {{ data.report.completedStoryPoints }}</div>
      </div>
      <div class="flex justify-end">
        <button type="button" class="btn-secondary" (click)="dialogRef.close()">Fermer</button>
      </div>
    </div>
  `,
})
export class SprintReportDialogComponent {
  readonly data = inject<SprintReportDialogData>(DIALOG_DATA);
  readonly dialogRef = inject<DialogRef<SprintReportDialogComponent, void>>(DialogRef);
}
