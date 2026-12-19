import type { SubjectSummary } from "./subject";

export type TaskStatus = "pending" | "in-progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  id: string;
  _id?: string;
  title: string;
  description?: string;
  subject: string | SubjectSummary | null;
  subjectData?: SubjectSummary | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  user?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaskQueryParams {
  status?: TaskStatus | "all";
  priority?: TaskPriority;
  subject?: string;
  search?: string;
  q?: string;
  sort?: "newest" | "desc" | "oldest" | "asc" | "priority";
  startDate?: string;
  endDate?: string;
  dateField?: "createdAt" | "dueDate";
  page?: number;
  limit?: number;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  subject?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  subject?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
}
