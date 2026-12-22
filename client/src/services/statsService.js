import { apiRequest } from "./api.js";

const MOCK_STORAGE_KEY = "studyai_tasks_v1";

function isNetworkError(error) {
  return (
    error instanceof TypeError ||
    /failed to fetch|networkerror|network request failed|load failed/i.test(
      error?.message || ""
    )
  );
}

function computeMockStats() {
  let tasks = [];
  if (typeof localStorage !== "undefined") {
    try {
      const saved = localStorage.getItem(MOCK_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          tasks = parsed;
        }
      }
    } catch {
      tasks = [];
    }
  }

  const statusCounts = {
    pending: 0,
    "in-progress": 0,
    completed: 0,
    total: tasks.length,
  };

  const priorityCounts = {
    low: 0,
    medium: 0,
    high: 0,
  };

  const subjectMap = {};

  for (const task of tasks) {
    if (task.status in statusCounts) {
      statusCounts[task.status] += 1;
    }
    if (task.priority in priorityCounts) {
      priorityCounts[task.priority] += 1;
    }

    const subjectName =
      typeof task.subject === "object" && task.subject !== null
        ? task.subject.name
        : task.subject || "Unassigned";

    if (!subjectMap[subjectName]) {
      subjectMap[subjectName] = {
        subjectId: null,
        name: subjectName,
        color: "#3B82F6",
        total: 0,
        completed: 0,
        pending: 0,
      };
    }
    subjectMap[subjectName].total += 1;
    if (task.status === "completed") {
      subjectMap[subjectName].completed += 1;
    } else if (task.status === "pending") {
      subjectMap[subjectName].pending += 1;
    }
  }

  const subjectBreakdown = Object.values(subjectMap).map((item) => ({
    ...item,
    completionRate:
      item.total === 0
        ? 0
        : Math.round((item.completed / item.total) * 1000) / 10,
  }));

  return {
    total: statusCounts.total,
    statusCounts,
    priorityCounts,
    subjectBreakdown,
    weeklyProgress: [],
  };
}

export const statsService = {
  async getTaskStats() {
    try {
      const response = await apiRequest("/stats/tasks");
      return response?.data ?? response;
    } catch (error) {
      if (!isNetworkError(error)) {
        throw error;
      }
      const mock = computeMockStats();
      return {
        total: mock.total,
        statusCounts: mock.statusCounts,
        priorityCounts: mock.priorityCounts,
      };
    }
  },

  async getDashboard() {
    try {
      const response = await apiRequest("/stats/dashboard");
      return response?.data ?? response;
    } catch (error) {
      if (!isNetworkError(error)) {
        throw error;
      }
      return computeMockStats();
    }
  },
};
