import { Component, Input, computed } from '@angular/core';
import {
  BACKLOG_ITEM_STATUS_LABELS,
  BACKLOG_ITEM_TYPE_LABELS,
  PROJECT_STATUS_LABELS,
  SPRINT_STATUS_LABELS,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from '../../models/enums';

type BadgeKind = 'project' | 'sprint' | 'task' | 'priority' | 'backlog' | 'type';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html',
})
export class StatusBadgeComponent {
  @Input({ required: true }) value = '';
  @Input() kind: BadgeKind = 'task';

  get label(): string {
    switch (this.kind) {
      case 'project':
        return PROJECT_STATUS_LABELS[this.value as keyof typeof PROJECT_STATUS_LABELS] ?? this.value;
      case 'sprint':
        return SPRINT_STATUS_LABELS[this.value as keyof typeof SPRINT_STATUS_LABELS] ?? this.value;
      case 'priority':
        return TASK_PRIORITY_LABELS[this.value as keyof typeof TASK_PRIORITY_LABELS] ?? this.value;
      case 'backlog':
        return BACKLOG_ITEM_STATUS_LABELS[this.value as keyof typeof BACKLOG_ITEM_STATUS_LABELS] ?? this.value;
      case 'type':
        return BACKLOG_ITEM_TYPE_LABELS[this.value as keyof typeof BACKLOG_ITEM_TYPE_LABELS] ?? this.value;
      default:
        return TASK_STATUS_LABELS[this.value as keyof typeof TASK_STATUS_LABELS] ?? this.value;
    }
  }

  get badgeClass(): string {
    const val = this.value;
    // Échec / Bloqué / Urgent / Rejeté / Bug
    if (['CANCELLED', 'BLOCKED', 'REJECTED', 'URGENT', 'HIGH', 'BUG'].includes(val)) {
      return 'bg-red-50 border-red-200 text-red-700';
    }
    // Succès / Actif / Terminé
    if (['ACTIVE', 'IN_PROGRESS', 'DONE', 'COMPLETED'].includes(val)) {
      return 'bg-slate-800 border-slate-800 text-white';
    }
    // Forcé / Neutre / Planifié
    if (['OPTIONAL', 'FORCED'].includes(val)) {
      return 'bg-transparent border-slate-300 text-slate-800';
    }
    // Neutre par défaut
    return 'bg-slate-100 border-slate-300 text-slate-800';
  }
}
