export interface TeamResponse {
  id: string;
  name: string;
  description: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  organizationId: string | null;
}

export interface CreateTeamRequest {
  name: string;
  description?: string | null;
  organizationId: string;
}

export interface UpdateTeamRequest {
  name: string;
  description?: string | null;
}

export interface TeamMemberResponse {
  id: string;
  userId: string;
  teamId: string;
  responsibility: string | null;
  joinedAt: string | null;
}

export interface AddTeamMemberRequest {
  userId: string;
  teamId: string;
  responsibility?: string | null;
}

export interface UpdateTeamMemberRequest {
  responsibility?: string | null;
}
