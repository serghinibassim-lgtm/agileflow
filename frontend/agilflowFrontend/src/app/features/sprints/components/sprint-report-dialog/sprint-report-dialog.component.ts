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
    <div class="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
      <h2 class="text-lg font-bold text-slate-900">Rapport – {{ data.report.sprintName }}</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">Objectif :</span> {{ data.report.goal || '—' }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">Équipe :</span> {{ data.report.teamName || '—' }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">Début :</span> {{ data.report.startDate }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">Fin :</span> {{ data.report.endDate }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">Statut :</span> {{ data.report.status }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">Tâches :</span> {{ data.report.totalTasks }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">À faire :</span> {{ data.report.todoTasks }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">En cours :</span> {{ data.report.inProgressTasks }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">En revue :</span> {{ data.report.inReviewTasks }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">Terminées :</span> {{ data.report.doneTasks }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">Bloquées :</span> {{ data.report.blockedTasks }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">Points planifiés :</span> {{ data.report.plannedStoryPoints }}</div>
        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><span class="font-semibold text-slate-700">Points terminés :</span> {{ data.report.completedStoryPoints }}</div>
      </div>
      <div class="flex justify-end pt-2">
        <button type="button" class="btn-secondary" (click)="dialogRef.close()">Fermer</button>
      </div>
    </div>
  `,
})
export class SprintReportDialogComponent {
  readonly data = inject<SprintReportDialogData>(DIALOG_DATA);
  readonly dialogRef = inject<DialogRef<SprintReportDialogComponent, void>>(DialogRef);
}
