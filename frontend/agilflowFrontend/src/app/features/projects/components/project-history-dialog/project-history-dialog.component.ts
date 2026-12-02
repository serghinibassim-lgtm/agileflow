import { Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '../../../../shared/services/dialog.service';

export interface ActivityHistoryResponse {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  description: string | null;
  performedById: string | null;
  createdAt: string | null;
}

export interface ProjectHistoryDialogData {
  projectName: string;
  items: ActivityHistoryResponse[];
}

@Component({
  selector: 'app-project-history-dialog',
  standalone: true,
  template: `
    <div class="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
      <h2 class="text-lg font-bold text-slate-900">Historique – {{ data.projectName }}</h2>
      @if (!data.items.length) {
        <p class="text-sm text-slate-500">Aucun historique disponible.</p>
      }
      <ul class="space-y-2.5">
        @for (item of data.items; track item.id) {
          <li class="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm">
            <div class="font-semibold text-slate-900">{{ item.action }}</div>
            <div class="text-slate-600 mt-0.5">{{ item.description }}</div>
            <div class="text-xs text-slate-500 mt-1.5">{{ item.createdAt }}</div>
          </li>
        }
      </ul>
      <div class="flex justify-end pt-2">
        <button type="button" class="btn-secondary" (click)="dialogRef.close()">Fermer</button>
      </div>
    </div>
  `,
})
export class ProjectHistoryDialogComponent {
  readonly data = inject<ProjectHistoryDialogData>(DIALOG_DATA);
  readonly dialogRef = inject(DialogRef<ProjectHistoryDialogComponent, void>);
}
