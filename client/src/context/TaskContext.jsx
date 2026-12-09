import { createContext, useContext, useEffect, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

const TaskContext = createContext(null);

const STORAGE_KEY = "studyai_tasks_v1";

const STARTER_TASKS = [
  {
    id: "task-001",
    title: "Review closures and async/await patterns",
    subject: "JavaScript",
    priority: "high",
    status: "completed",
  },
  {
    id: "task-002",
    title: "Build reusable modal component with hooks",
    subject: "React",
    priority: "medium",
    status: "in-progress",
  },
  {
    id: "task-003",
    title: "Set up Express router and middleware",
    subject: "Node.js",
    priority: "low",
    status: "pending",
  },
];

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useLocalStorage(STORAGE_KEY, STARTER_TASKS);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const stats = tasks.reduce(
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
  );

  useEffect(() => {
    document.title = `StudyAI — ${stats.pending} tasks pending`;
  }, [stats.pending]);

  const addTask = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const updateTask = (updatedTask) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
  };

  const deleteTask = (taskId) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  const toggleTaskStatus = (taskId) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) {
          return task;
        }
        const nextStatus =
          task.status === "completed" ? "pending" : "completed";
        return { ...task, status: nextStatus };
      })
    );
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    const matchesFilter = filter === "all" || task.status === filter;
    if (!matchesFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      task.title.toLowerCase().includes(normalizedQuery) ||
      task.subject.toLowerCase().includes(normalizedQuery)
    );
  });

  const value = {
    tasks,
    filteredTasks,
    stats,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
  };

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
