import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { TaskPriority, TaskStatus } from '../../../shared/models/enums';
import {
  CommentResponse,
  CreateCommentRequest,
  CreateTaskRequest,
  TaskHistoryResponse,
  TaskResponse,
  UpdateTaskRequest,
} from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/tasks`;
  private readonly commentsUrl = `${environment.apiUrl}/comments`;

  findAll(assignedTo?: string | null, status?: TaskStatus | null): Observable<TaskResponse[]> {
    let params = new HttpParams();
    if (assignedTo) {
      params = params.set('assignedTo', assignedTo);
    }
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<TaskResponse[]>(this.apiUrl, { params });
  }

  findTaskHistory(taskId: string): Observable<TaskHistoryResponse[]> {
    return this.http.get<TaskHistoryResponse[]>(`${environment.apiUrl}/task-history/task/${taskId}`);
  }

  findById(id: string): Observable<TaskResponse> {
    return this.http.get<TaskResponse>(`${this.apiUrl}/${id}`);
  }

  create(request: CreateTaskRequest): Observable<TaskResponse> {
    return this.http.post<TaskResponse>(this.apiUrl, request);
  }

  update(id: string, request: UpdateTaskRequest): Observable<TaskResponse> {
    return this.http.put<TaskResponse>(`${this.apiUrl}/${id}`, request);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  findComments(): Observable<CommentResponse[]> {
    return this.http.get<CommentResponse[]>(this.commentsUrl);
  }

  addComment(request: CreateCommentRequest): Observable<CommentResponse> {
    return this.http.post<CommentResponse>(this.commentsUrl, request);
  }

  deleteComment(id: string): Observable<void> {
    return this.http.delete<void>(`${this.commentsUrl}/${id}`);
  }
}
