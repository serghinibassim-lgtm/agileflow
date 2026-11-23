import { NgStyle } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import {
  BACKLOG_ITEM_STATUS_LABELS,
  BACKLOG_ITEM_TYPE_LABELS,
  PROJECT_STATUS_LABELS,
  SPRINT_STATUS_LABELS,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from '../../models/enums';

type BadgeKind = 'project' | 'sprint' | 'task' | 'priority' | 'backlog' | 'type';

interface ChipTone {
  background: string;
  color: string;
}

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [MatChipsModule, NgStyle],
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

  get tone(): ChipTone {
    const value = this.value;
    if (['ACTIVE', 'IN_PROGRESS', 'DONE', 'COMPLETED'].includes(value)) {
      return { background: '#ecfdf5', color: '#047857' };
    }
    if (['PLANNING', 'PLANNED', 'TODO', 'NEW', 'READY', 'REFINED'].includes(value)) {
      return { background: '#eff6ff', color: '#1d4ed8' };
    }
    if (['ON_HOLD', 'IN_REVIEW', 'MEDIUM', 'IMPROVEMENT', 'TECHNICAL_TASK'].includes(value)) {
      return { background: '#fffbeb', color: '#b45309' };
    }
    if (['CANCELLED', 'BLOCKED', 'REJECTED', 'URGENT', 'HIGH', 'BUG'].includes(value)) {
      return { background: '#fff1f2', color: '#be123c' };
    }
    return { background: '#f1f5f9', color: '#475569' };
  }

  get chipStyles(): Record<string, string> {
    return {
      '--mat-chip-elevated-container-color': this.tone.background,
      '--mat-chip-label-text-color': this.tone.color,
    };
  }
}
