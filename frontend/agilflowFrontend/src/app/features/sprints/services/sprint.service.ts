import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AddSprintBacklogItemRequest,
  CreateSprintRequest,
  SprintBacklogItemResponse,
  SprintResponse,
  UpdateSprintRequest,
} from '../models/sprint.model';

@Injectable({ providedIn: 'root' })
export class SprintService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/sprints`;
  private readonly sprintBacklogUrl = `${environment.apiUrl}/sprint-backlog`;

  findAll(): Observable<SprintResponse[]> {
    return this.http.get<SprintResponse[]>(this.apiUrl);
  }

  findById(id: string): Observable<SprintResponse> {
    return this.http.get<SprintResponse>(`${this.apiUrl}/${id}`);
  }

  create(request: CreateSprintRequest): Observable<SprintResponse> {
    return this.http.post<SprintResponse>(this.apiUrl, request);
  }

  update(id: string, request: UpdateSprintRequest): Observable<SprintResponse> {
    return this.http.put<SprintResponse>(`${this.apiUrl}/${id}`, request);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  findSprintBacklogItems(): Observable<SprintBacklogItemResponse[]> {
    return this.http.get<SprintBacklogItemResponse[]>(this.sprintBacklogUrl);
  }

  addSprintBacklogItem(request: AddSprintBacklogItemRequest): Observable<SprintBacklogItemResponse> {
    return this.http.post<SprintBacklogItemResponse>(this.sprintBacklogUrl, request);
  }

  removeSprintBacklogItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.sprintBacklogUrl}/${id}`);
  }
}
