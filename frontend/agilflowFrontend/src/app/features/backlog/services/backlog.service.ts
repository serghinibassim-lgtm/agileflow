import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AcceptanceCriterionResponse,
  BacklogItemResponse,
  CreateAcceptanceCriterionRequest,
  CreateBacklogItemRequest,
  UpdateBacklogItemRequest,
} from '../models/backlog.model';

@Injectable({ providedIn: 'root' })
export class BacklogService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/product-backlog`;
  private readonly criteriaUrl = `${environment.apiUrl}/acceptance-criteria`;

  findAll(): Observable<BacklogItemResponse[]> {
    return this.http.get<BacklogItemResponse[]>(this.apiUrl);
  }

  findById(id: string): Observable<BacklogItemResponse> {
    return this.http.get<BacklogItemResponse>(`${this.apiUrl}/${id}`);
  }

  create(request: CreateBacklogItemRequest): Observable<BacklogItemResponse> {
    return this.http.post<BacklogItemResponse>(this.apiUrl, request);
  }

  update(id: string, request: UpdateBacklogItemRequest): Observable<BacklogItemResponse> {
    return this.http.put<BacklogItemResponse>(`${this.apiUrl}/${id}`, request);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  findAcceptanceCriteria(): Observable<AcceptanceCriterionResponse[]> {
    return this.http.get<AcceptanceCriterionResponse[]>(this.criteriaUrl);
  }

  createAcceptanceCriterion(request: CreateAcceptanceCriterionRequest): Observable<AcceptanceCriterionResponse> {
    return this.http.post<AcceptanceCriterionResponse>(this.criteriaUrl, request);
  }

  deleteAcceptanceCriterion(id: string): Observable<void> {
    return this.http.delete<void>(`${this.criteriaUrl}/${id}`);
  }
}
