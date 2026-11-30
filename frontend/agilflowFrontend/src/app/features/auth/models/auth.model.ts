export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
}

export interface AuthUser {
  email: string;
  roles: string[];
  organizationId: string | null;
}

export interface RegisterRequest {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  organizationName: string;
  organizationDescription?: string | null;
  organizationEmail?: string | null;
  organizationPhone?: string | null;
  organizationAddress?: string | null;
}
