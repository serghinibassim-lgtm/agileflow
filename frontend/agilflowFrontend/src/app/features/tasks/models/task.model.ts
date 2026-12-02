import { TaskPriority, TaskStatus } from '../../../shared/models/enums';

export interface TaskHistoryResponse {
  id: string;
  action: string;
  oldValue: string | null;
  newValue: string | null;
  description: string | null;
  taskId: string | null;
  performedById: string | null;
  createdAt: string | null;
}

export interface TaskResponse {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  sprintBacklogItemId: string | null;
  assignedToId: string | null;
  createdById: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateTaskRequest {
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  sprintBacklogItemId: string;
  assignedToId?: string | null;
  createdById?: string | null;
}

export interface UpdateTaskRequest {
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  assignedToId?: string | null;
}

export interface CommentResponse {
  id: string;
  content: string;
  taskId: string | null;
  authorId: string | null;
  createdAt: string | null;
}

export interface CreateCommentRequest {
  content: string;
  taskId: string;
  authorId: string;
}
