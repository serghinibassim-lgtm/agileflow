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
}

export interface CreateProjectRequest {
  name: string;
  description?: string | null;
  startDate: string;
  endDate?: string | null;
  status: ProjectStatus;
  organizationId: string;
}

export interface UpdateProjectRequest {
  name: string;
  description?: string | null;
  startDate: string;
  endDate?: string | null;
  status: ProjectStatus;
}
