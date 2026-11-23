export enum RoleName {
  ADMIN_SYS = 'ADMIN_SYS',
  ADMIN_ORGANISATION = 'ADMIN_ORGANISATION',
  PRODUCT_OWNER = 'PRODUCT_OWNER',
  SCRUM_MASTER = 'SCRUM_MASTER',
  DEVELOPPER = 'DEVELOPPER',
}

export const ROLE_LABELS: Record<RoleName, string> = {
  [RoleName.ADMIN_SYS]: 'Administrateur système',
  [RoleName.ADMIN_ORGANISATION]: 'Administrateur organisation',
  [RoleName.PRODUCT_OWNER]: 'Product Owner',
  [RoleName.SCRUM_MASTER]: 'Scrum Master',
  [RoleName.DEVELOPPER]: 'Développeur',
};

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  ACTIVE = 'ACTIVE',
  ON_HOLD = 'ON_HOLD',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  [ProjectStatus.PLANNING]: 'Planification',
  [ProjectStatus.ACTIVE]: 'Actif',
  [ProjectStatus.ON_HOLD]: 'En pause',
  [ProjectStatus.COMPLETED]: 'Terminé',
  [ProjectStatus.CANCELLED]: 'Annulé',
};

export enum SprintStatus {
  PLANNED = 'PLANNED',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export const SPRINT_STATUS_LABELS: Record<SprintStatus, string> = {
  [SprintStatus.PLANNED]: 'Planifié',
  [SprintStatus.ACTIVE]: 'Actif',
  [SprintStatus.COMPLETED]: 'Terminé',
  [SprintStatus.CANCELLED]: 'Annulé',
};

export enum BacklogItemType {
  USER_STORY = 'USER_STORY',
  FEATURE = 'FEATURE',
  BUG = 'BUG',
  IMPROVEMENT = 'IMPROVEMENT',
  TECHNICAL_TASK = 'TECHNICAL_TASK',
}

export const BACKLOG_ITEM_TYPE_LABELS: Record<BacklogItemType, string> = {
  [BacklogItemType.USER_STORY]: 'User story',
  [BacklogItemType.FEATURE]: 'Fonctionnalité',
  [BacklogItemType.BUG]: 'Bug',
  [BacklogItemType.IMPROVEMENT]: 'Amélioration',
  [BacklogItemType.TECHNICAL_TASK]: 'Tâche technique',
};

export enum BacklogItemStatus {
  NEW = 'NEW',
  REFINED = 'REFINED',
  READY = 'READY',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
  REJECTED = 'REJECTED',
}

export const BACKLOG_ITEM_STATUS_LABELS: Record<BacklogItemStatus, string> = {
  [BacklogItemStatus.NEW]: 'Nouveau',
  [BacklogItemStatus.REFINED]: 'Raffiné',
  [BacklogItemStatus.READY]: 'Prêt',
  [BacklogItemStatus.IN_PROGRESS]: 'En cours',
  [BacklogItemStatus.DONE]: 'Terminé',
  [BacklogItemStatus.REJECTED]: 'Rejeté',
};

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  IN_REVIEW = 'IN_REVIEW',
  DONE = 'DONE',
  BLOCKED = 'BLOCKED',
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  [TaskStatus.TODO]: 'À faire',
  [TaskStatus.IN_PROGRESS]: 'En cours',
  [TaskStatus.IN_REVIEW]: 'En revue',
  [TaskStatus.DONE]: 'Terminé',
  [TaskStatus.BLOCKED]: 'Bloqué',
};

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  [TaskPriority.LOW]: 'Basse',
  [TaskPriority.MEDIUM]: 'Moyenne',
  [TaskPriority.HIGH]: 'Haute',
  [TaskPriority.URGENT]: 'Urgente',
};

export enum NotificationType {
  TASK_ASSIGNED = 'TASK_ASSIGNED',
  TASK_UPDATED = 'TASK_UPDATED',
  COMMENT_ADDED = 'COMMENT_ADDED',
  SPRINT_STARTED = 'SPRINT_STARTED',
  SPRINT_COMPLETED = 'SPRINT_COMPLETED',
  PROJECT_INVITATION = 'PROJECT_INVITATION',
  GENERAL = 'GENERAL',
}

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  [NotificationType.TASK_ASSIGNED]: 'Tâche assignée',
  [NotificationType.TASK_UPDATED]: 'Tâche mise à jour',
  [NotificationType.COMMENT_ADDED]: 'Commentaire ajouté',
  [NotificationType.SPRINT_STARTED]: 'Sprint démarré',
  [NotificationType.SPRINT_COMPLETED]: 'Sprint terminé',
  [NotificationType.PROJECT_INVITATION]: 'Invitation projet',
  [NotificationType.GENERAL]: 'Général',
};

export interface ValidationErrors {
  [field: string]: string;
}

export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Array<{ field: string; message: string }>;
}
