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
import { statsService } from "../services/statsService";
import { taskService } from "../services/taskService";

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const fetchTasksAndStats = useCallback(async () => {
    if (!isAuthenticated) {
      return { tasks: [], dashboardStats: null };
    }

    const [tasks, dashboardStats] = await Promise.all([
      taskService.getAll(),
      statsService.getDashboard().catch(() => null),
    ]);

    return { tasks, dashboardStats };
  }, [isAuthenticated]);

  const {
    data,
    setData,
    loading,
    error,
    refetch,
  } = useFetch(fetchTasksAndStats, [fetchTasksAndStats]);

  const [filter, setFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [mutationError, setMutationError] = useState(null);

  const tasks = useMemo(
    () => (Array.isArray(data?.tasks) ? data.tasks : []),
    [data]
  );

  const setTasksList = useCallback(
    (updater) => {
      setData((prev) => {
        const currentTasks = Array.isArray(prev?.tasks) ? prev.tasks : [];
        const nextTasks =
          typeof updater === "function" ? updater(currentTasks) : updater;
        return {
          ...(prev || {}),
          tasks: nextTasks,
        };
      });
    },
    [setData]
  );

  const refreshServerStats = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }

    try {
      const dashboardStats = await statsService.getDashboard();
      setData((prev) => ({
        ...(prev || { tasks: [] }),
        dashboardStats,
      }));
    } catch {
      // Keep client-derived stats if stats endpoint refresh fails
    }
  }, [isAuthenticated, setData]);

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

  const dashboardStats = data?.dashboardStats ?? null;

  useEffect(() => {
    document.title = `StudyAI — ${stats.pending} tasks pending`;
  }, [stats.pending]);

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  const handleAddTask = useCallback(
    async (newTask) => {
      setMutationError(null);
      const previousTasks = tasks;
      const tempId = newTask.id || `temp-${Date.now()}`;
      const optimisticTask = { ...newTask, id: tempId };

      setTasksList((prev) => [optimisticTask, ...prev]);

      try {
        const created = await taskService.create(newTask);
        setTasksList((prev) =>
          prev.map((task) => (task.id === tempId ? created : task))
        );
        refreshServerStats();
        return created;
      } catch (err) {
        setTasksList(previousTasks);
        const message = err?.message || "Failed to add task. Changes reverted.";
        setMutationError(message);
        throw err;
      }
    },
    [tasks, setTasksList, refreshServerStats]
  );

  const handleUpdateTask = useCallback(
    async (updatedTask) => {
      setMutationError(null);
      const previousTasks = tasks;

      setTasksList((prev) =>
        prev.map((task) =>
          task.id === updatedTask.id ? { ...task, ...updatedTask } : task
        )
      );

      try {
        const saved = await taskService.update(updatedTask.id, updatedTask);
        setTasksList((prev) =>
          prev.map((task) => (task.id === saved.id ? saved : task))
        );
        refreshServerStats();
        return saved;
      } catch (err) {
        setTasksList(previousTasks);
        const message =
          err?.message || "Failed to update task. Changes reverted.";
        setMutationError(message);
        throw err;
      }
    },
    [tasks, setTasksList, refreshServerStats]
  );

  const handleDeleteTask = useCallback(
    async (taskId) => {
      setMutationError(null);
      const previousTasks = tasks;

      setTasksList((prev) => prev.filter((task) => task.id !== taskId));

      try {
        await taskService.delete(taskId);
        refreshServerStats();
      } catch (err) {
        setTasksList(previousTasks);
        const message =
          err?.message || "Failed to delete task. Changes reverted.";
        setMutationError(message);
        throw err;
      }
    },
    [tasks, setTasksList, refreshServerStats]
  );

  const handleToggleStatus = useCallback(
    async (taskId) => {
      const target = tasks.find((task) => task.id === taskId);
      if (!target) {
        return null;
      }

      setMutationError(null);
      const previousTasks = tasks;
      const nextStatus = target.status === "completed" ? "pending" : "completed";

      setTasksList((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, status: nextStatus } : task
        )
      );

      try {
        const saved = await taskService.update(taskId, { status: nextStatus });
        setTasksList((prev) =>
          prev.map((task) => (task.id === taskId ? saved : task))
        );
        refreshServerStats();
        return saved;
      } catch (err) {
        setTasksList(previousTasks);
        setMutationError(
          err?.message || "Failed to update task status. Changes reverted."
        );
        return null;
      }
    },
    [tasks, setTasksList, refreshServerStats]
  );

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const priorityRank = { high: 1, medium: 2, low: 3 };

    const matching = tasks.filter((task) => {
      const matchesStatus = filter === "all" || task.status === filter;
      if (!matchesStatus) {
        return false;
      }

      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;
      if (!matchesPriority) {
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

    if (sortBy === "priority") {
      return [...matching].sort(
        (a, b) =>
          (priorityRank[a.priority] ?? 99) - (priorityRank[b.priority] ?? 99)
      );
    }

    if (sortBy === "oldest") {
      return [...matching].sort(
        (a, b) =>
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime()
      );
    }

    return matching;
  }, [tasks, filter, priorityFilter, sortBy, searchQuery]);

  const value = useMemo(
    () => ({
      tasks,
      filteredTasks,
      stats,
      dashboardStats,
      loading,
      error,
      mutationError,
      clearMutationError,
      refetch,
      filter,
      setFilter,
      priorityFilter,
      setPriorityFilter,
      sortBy,
      setSortBy,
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
      dashboardStats,
      loading,
      error,
      mutationError,
      clearMutationError,
      refetch,
      filter,
      priorityFilter,
      sortBy,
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
