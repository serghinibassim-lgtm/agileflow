import { Injectable, signal } from '@angular/core';
import { AuthUser } from '../../features/auth/models/auth.model';

interface JwtPayload {
  sub?: string;
  roles?: string[];
  exp?: number;
  organizationId?: string | null;
}

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private readonly tokenKey = 'agilflow_token';
  private readonly currentUser = signal<AuthUser | null>(this.readUser());

  readonly user = this.currentUser.asReadonly();

  save(token: string): void {
    localStorage.setItem(this.tokenKey, token);
    this.currentUser.set(this.readUser());
  }

  clear(): void {
    localStorage.removeItem(this.tokenKey);
    this.currentUser.set(null);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    const payload = this.decodePayload(this.getToken());
    if (!payload) {
      return false;
    }
    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      this.clear();
      return false;
    }
    return true;
  }

  hasAnyRole(roles: string[]): boolean {
    if (!roles.length) {
      return true;
    }
    const user = this.currentUser();
    return !!user && roles.some((role) => user.roles.includes(role.replace(/^ROLE_/, '')));
  }

  private readUser(): AuthUser | null {
    const payload = this.decodePayload(this.getToken());
    if (!payload) {
      return null;
    }
    return {
      email: payload.sub ?? '',
      roles: (payload.roles ?? [])
        .map((role) => role.replace(/^ROLE_/, '')),
      organizationId: payload.organizationId ?? null,
    };
  }

  private decodePayload(token: string | null): JwtPayload | null {
    if (!token) {
      return null;
    }
    try {
      return JSON.parse(this.decodeBase64Url(token.split('.')[1])) as JwtPayload;
    } catch {
      return null;
    }
  }

  private decodeBase64Url(value: string): string {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );
  }
}
