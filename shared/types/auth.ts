export type UserRole = "student" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role?: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponseData {
  user: User;
  token: string;
}

export interface AuthActionResult {
  success: boolean;
  user?: User;
  error?: string;
}
