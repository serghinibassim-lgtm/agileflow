import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  CommentResponse,
  CreateCommentRequest,
  CreateTaskRequest,
  TaskResponse,
  UpdateTaskRequest,
} from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/tasks`;
  private readonly commentsUrl = `${environment.apiUrl}/comments`;

  findAll(): Observable<TaskResponse[]> {
    return this.http.get<TaskResponse[]>(this.apiUrl);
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
