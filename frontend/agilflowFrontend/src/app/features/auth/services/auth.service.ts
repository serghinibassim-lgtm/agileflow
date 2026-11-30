import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject } from '@angular/core';
import { Observable, finalize, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { TokenStorageService } from '../../../core/services/token-storage.service';
import { LoginRequest, LoginResponse, RegisterRequest } from '../models/auth.model';

import { RoleName } from '../../../shared/models/enums';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly apiUrl = environment.apiUrl;

  readonly user = this.tokenStorage.user;
  readonly isAuthenticated = computed(() => this.tokenStorage.user() !== null);

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/api/auth/login`, request)
      .pipe(tap((response) => this.tokenStorage.save(response.token)));
  }

  register(request: RegisterRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/api/auth/register`, request)
      .pipe(tap((response) => this.tokenStorage.save(response.token)));
  }

  logout(): Observable<void> {
    return this.http
      .post<void>(`${this.apiUrl}/api/auth/logout`, {})
      .pipe(finalize(() => this.tokenStorage.clear()));
  }

  logoutLocally(): void {
    this.tokenStorage.clear();
  }

  hasRole(role: string): boolean {
    return this.tokenStorage.hasAnyRole([role]);
  }

  hasAnyRole(roles: (string | RoleName)[]): boolean {
    return this.tokenStorage.hasAnyRole(roles.map((r) => String(r)));
  }
}
