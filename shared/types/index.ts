export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  count: number;
  total: number;
  pages: number;
  data: T[];
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  stack?: string;
}

export * from "./auth";
export * from "./subject";
export * from "./task";
export * from "./stats";
