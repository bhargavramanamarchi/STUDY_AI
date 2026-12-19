export interface TaskStatusCounts {
  pending: number;
  "in-progress": number;
  completed: number;
  total: number;
}

export interface TaskPriorityCounts {
  low: number;
  medium: number;
  high: number;
}

export interface SubjectBreakdownItem {
  subjectId: string | null;
  name: string;
  color: string;
  total: number;
  completed: number;
  pending: number;
  completionRate: number;
}

export interface WeeklyProgressItem {
  date: string;
  count: number;
}

export interface DashboardStats {
  total: number;
  statusCounts: TaskStatusCounts;
  priorityCounts: TaskPriorityCounts;
  subjectBreakdown: SubjectBreakdownItem[];
  weeklyProgress: WeeklyProgressItem[];
}
