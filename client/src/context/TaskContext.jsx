import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import { useFetch } from "../hooks/useFetch";
import { taskService } from "../services/taskService";

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const fetchTasksForSession = useCallback(async () => {
    if (!isAuthenticated) {
      return [];
    }
    return taskService.getAll();
  }, [isAuthenticated]);

  const {
    data,
    setData: setTasks,
    loading,
    error,
    refetch,
  } = useFetch(fetchTasksForSession, [fetchTasksForSession]);

  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const tasks = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const stats = useMemo(
    () =>
      tasks.reduce(
        (acc, task) => {
          acc.total += 1;
          if (task.status === "pending") {
            acc.pending += 1;
          } else if (task.status === "in-progress") {
            acc.inProgress += 1;
          } else if (task.status === "completed") {
            acc.completed += 1;
          }
          return acc;
        },
        { total: 0, pending: 0, inProgress: 0, completed: 0 }
      ),
    [tasks]
  );

  useEffect(() => {
    document.title = `StudyAI — ${stats.pending} tasks pending`;
  }, [stats.pending]);

  const handleAddTask = useCallback(
    async (newTask) => {
      const created = await taskService.create(newTask);
      setTasks((prev) => [created, ...(Array.isArray(prev) ? prev : [])]);
      return created;
    },
    [setTasks]
  );

  const handleUpdateTask = useCallback(
    async (updatedTask) => {
      const saved = await taskService.update(updatedTask.id, updatedTask);
      setTasks((prev) =>
        (Array.isArray(prev) ? prev : []).map((task) =>
          task.id === saved.id ? saved : task
        )
      );
      return saved;
    },
    [setTasks]
  );

  const handleDeleteTask = useCallback(
    async (taskId) => {
      await taskService.delete(taskId);
      setTasks((prev) =>
        (Array.isArray(prev) ? prev : []).filter((task) => task.id !== taskId)
      );
    },
    [setTasks]
  );

  const handleToggleStatus = useCallback(
    async (taskId) => {
      const target = tasks.find((task) => task.id === taskId);
      if (!target) {
        return null;
      }

      const nextStatus = target.status === "completed" ? "pending" : "completed";
      const saved = await taskService.update(taskId, { status: nextStatus });

      setTasks((prev) =>
        (Array.isArray(prev) ? prev : []).map((task) =>
          task.id === taskId ? saved : task
        )
      );

      return saved;
    },
    [tasks, setTasks]
  );

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesFilter = filter === "all" || task.status === filter;
      if (!matchesFilter) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return (
        task.title.toLowerCase().includes(normalizedQuery) ||
        String(task.subject || "")
          .toLowerCase()
          .includes(normalizedQuery)
      );
    });
  }, [tasks, filter, searchQuery]);

  const value = useMemo(
    () => ({
      tasks,
      filteredTasks,
      stats,
      loading,
      error,
      refetch,
      filter,
      setFilter,
      searchQuery,
      setSearchQuery,
      addTask: handleAddTask,
      updateTask: handleUpdateTask,
      deleteTask: handleDeleteTask,
      toggleTaskStatus: handleToggleStatus,
    }),
    [
      tasks,
      filteredTasks,
      stats,
      loading,
      error,
      refetch,
      filter,
      searchQuery,
      handleAddTask,
      handleUpdateTask,
      handleDeleteTask,
      handleToggleStatus,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error("useTasks must be used within a TaskProvider");
  }
  return context;
}
