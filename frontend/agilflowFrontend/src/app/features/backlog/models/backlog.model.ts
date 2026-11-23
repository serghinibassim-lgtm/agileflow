import { BacklogItemStatus, BacklogItemType } from '../../../shared/models/enums';

export interface BacklogItemResponse {
  id: string;
  title: string;
  description: string | null;
  type: BacklogItemType;
  status: BacklogItemStatus;
  priority: number | null;
  storyPoints: number | null;
  projectId: string | null;
  createdById: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateBacklogItemRequest {
  title: string;
  description?: string | null;
  type: BacklogItemType;
  status: BacklogItemStatus;
  priority?: number | null;
  storyPoints?: number | null;
  projectId: string;
  createdById?: string | null;
}

export interface UpdateBacklogItemRequest {
  title: string;
  description?: string | null;
  type: BacklogItemType;
  status: BacklogItemStatus;
  priority?: number | null;
  storyPoints?: number | null;
}

export interface AcceptanceCriterionResponse {
  id: string;
  description: string;
  completed: boolean;
  backlogItemId: string | null;
}

export interface CreateAcceptanceCriterionRequest {
  description: string;
  backlogItemId: string;
}
