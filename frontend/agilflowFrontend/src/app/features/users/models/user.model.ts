import { RoleName } from '../../../shared/models/enums';

export interface UserResponse {
  userId: string;
  firstname: string;
  lastname: string;
  email: string;
  organizationId: string | null;
  roles: RoleName[];
  profilePhoto?: string | null;
}

export interface CreateUserRequest {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  organizationId?: string | null;
  roleIds?: string[] | null;
}

export interface UpdateUserRequest {
  firstname: string;
  lastname: string;
  email: string;
  organizationId?: string | null;
  roleIds?: string[] | null;
}


export interface UpdateProfileRequest {
  firstname: string;
  lastname: string;
  email: string;
  profilePhoto?: string | null;
}

export interface ChangePasswordRequest {
  oldPassword?: string | null;
  newPassword: string;
}
