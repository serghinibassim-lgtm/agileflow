import { ProjectStatus } from '../../../shared/models/enums';

export interface ProjectResponse {
  id: string;
  name: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  status: ProjectStatus;
  createdAt: string | null;
  updatedAt: string | null;
  organizationId: string | null;
  productOwnerId: string | null;
  productOwnerName: string | null;
  teamIds: string[];
  teamNames: string[];
  archived: boolean;
}

export interface CreateProjectRequest {
  name: string;
  description?: string | null;
  startDate: string;
  endDate?: string | null;
  status: ProjectStatus;
  organizationId: string;
  productOwnerId?: string | null;
  teamIds?: string[];
}

export interface UpdateProjectRequest {
  name: string;
  description?: string | null;
  startDate: string;
  endDate?: string | null;
  status: ProjectStatus;
  productOwnerId?: string | null;
  teamIds?: string[];
  archived: boolean;
}
