import { apiClient } from "./api.js";

export const getTasks = () => apiClient("/tasks");

export const createTask = (data) =>
  apiClient("/tasks", { method: "POST", body: data });

export const updateTask = (id, data) =>
  apiClient(`/tasks/${id}`, { method: "PATCH", body: data });

export const deleteTask = (id) =>
  apiClient(`/tasks/${id}`, { method: "DELETE" });

export const taskService = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
