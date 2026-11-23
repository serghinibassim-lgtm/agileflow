import { SprintStatus } from '../../../shared/models/enums';

export interface SprintResponse {
  id: string;
  name: string;
  goal: string | null;
  startDate: string | null;
  endDate: string | null;
  status: SprintStatus;
  projectId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateSprintRequest {
  name: string;
  goal?: string | null;
  startDate: string;
  endDate: string;
  status: SprintStatus;
  projectId: string;
}

export interface UpdateSprintRequest {
  name: string;
  goal?: string | null;
  startDate: string;
  endDate: string;
  status: SprintStatus;
}

export interface SprintBacklogItemResponse {
  id: string;
  sprintId: string | null;
  backlogItemId: string | null;
  plannedStoryPoints: number;
  notes: string | null;
}

export interface AddSprintBacklogItemRequest {
  sprintId: string;
  backlogItemId: string;
  plannedStoryPoints: number;
  notes?: string | null;
}
