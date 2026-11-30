import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AddTeamMemberRequest,
  CreateTeamRequest,
  TeamMemberResponse,
  TeamResponse,
  UpdateTeamMemberRequest,
  UpdateTeamRequest,
} from '../models/team.model';

@Injectable({ providedIn: 'root' })
export class TeamService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/teams`;
  private readonly membersUrl = `${environment.apiUrl}/team-members`;

  findAll(): Observable<TeamResponse[]> {
    return this.http.get<TeamResponse[]>(this.apiUrl);
  }

  findById(id: string): Observable<TeamResponse> {
    return this.http.get<TeamResponse>(`${this.apiUrl}/${id}`);
  }

  create(request: CreateTeamRequest): Observable<TeamResponse> {
    return this.http.post<TeamResponse>(this.apiUrl, request);
  }

  update(id: string, request: UpdateTeamRequest): Observable<TeamResponse> {
    return this.http.put<TeamResponse>(`${this.apiUrl}/${id}`, request);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  findMembers(): Observable<TeamMemberResponse[]> {
    return this.http.get<TeamMemberResponse[]>(this.membersUrl);
  }

  addMember(request: AddTeamMemberRequest): Observable<TeamMemberResponse> {
    return this.http.post<TeamMemberResponse>(this.membersUrl, request);
  }

  removeMember(id: string): Observable<void> {
    return this.http.delete<void>(`${this.membersUrl}/${id}`);
  }

  updateMember(id: string, request: UpdateTeamMemberRequest): Observable<TeamMemberResponse> {
    return this.http.put<TeamMemberResponse>(`${this.membersUrl}/${id}`, request);
  }
}
