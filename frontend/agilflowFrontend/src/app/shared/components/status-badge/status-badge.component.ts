import { Component, Input } from '@angular/core';
import {
  BACKLOG_ITEM_STATUS_LABELS,
  BACKLOG_ITEM_TYPE_LABELS,
  PROJECT_STATUS_LABELS,
  SPRINT_STATUS_LABELS,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from '../../models/enums';

type BadgeKind = 'project' | 'sprint' | 'task' | 'priority' | 'backlog' | 'type';

interface BadgeTone {
  badge: string;
  dot: string;
}

const TONES = {
  neutral: {
    badge: 'bg-slate-100 border-slate-300 text-slate-700',
    dot: 'bg-slate-500',
  },
  info: {
    badge: 'bg-blue-50 border-blue-200 text-blue-700',
    dot: 'bg-blue-600',
  },
  indigo: {
    badge: 'bg-indigo-50 border-indigo-200 text-indigo-700',
    dot: 'bg-indigo-600',
  },
  review: {
    badge: 'bg-purple-50 border-purple-200 text-purple-700',
    dot: 'bg-purple-600',
  },
  success: {
    badge: 'bg-green-50 border-green-200 text-green-700',
    dot: 'bg-green-600',
  },
  completedDark: {
    badge: 'bg-emerald-100 border-emerald-300 text-emerald-900',
    dot: 'bg-emerald-700',
  },
  warning: {
    badge: 'bg-amber-50 border-amber-200 text-amber-800',
    dot: 'bg-amber-600',
  },
  highPriority: {
    badge: 'bg-orange-50 border-orange-200 text-orange-800',
    dot: 'bg-orange-600',
  },
  danger: {
    badge: 'bg-red-50 border-red-200 text-red-700',
    dot: 'bg-red-600',
  },
  mutedDanger: {
    badge: 'bg-slate-100 border-slate-300 text-slate-600',
    dot: 'bg-red-400',
  },
  lowPriority: {
    badge: 'bg-sky-50 border-sky-200 text-sky-700',
    dot: 'bg-sky-500',
  },
} as const satisfies Record<string, BadgeTone>;

const KIND_TONES: Record<BadgeKind, Record<string, BadgeTone>> = {
  task: {
    TODO: TONES.neutral,
    IN_PROGRESS: TONES.info,
    IN_REVIEW: TONES.review,
    DONE: TONES.success,
    BLOCKED: TONES.danger,
  },
  project: {
    ACTIVE: TONES.success,
    PLANNING: TONES.info,
    ON_HOLD: TONES.warning,
    COMPLETED: TONES.completedDark,
    CANCELLED: TONES.mutedDanger,
  },
  sprint: {
    ACTIVE: TONES.indigo,
    COMPLETED: TONES.success,
    PLANNED: TONES.neutral,
    CANCELLED: TONES.mutedDanger,
  },
  priority: {
    LOW: TONES.lowPriority,
    MEDIUM: TONES.warning,
    HIGH: TONES.highPriority,
    URGENT: TONES.danger,
  },
  backlog: {
    NEW: TONES.neutral,
    REFINED: TONES.info,
    READY: TONES.indigo,
    IN_PROGRESS: TONES.info,
    DONE: TONES.success,
    REJECTED: TONES.danger,
  },
  type: {
    USER_STORY: TONES.indigo,
    FEATURE: TONES.review,
    BUG: TONES.danger,
    IMPROVEMENT: TONES.info,
    TECHNICAL_TASK: TONES.neutral,
  },
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html',
})
export class StatusBadgeComponent {
  @Input({ required: true }) value = '';
  @Input() kind: BadgeKind = 'task';
  @Input() showDot = true;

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

  private get tone(): BadgeTone {
    return KIND_TONES[this.kind]?.[this.value] ?? TONES.neutral;
  }

  get badgeClass(): string {
    return this.tone.badge;
  }

  get dotClass(): string {
    return this.tone.dot;
  }
}
