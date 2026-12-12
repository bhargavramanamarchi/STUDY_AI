import { apiRequest } from "./api.js";

const MOCK_STORAGE_KEY = "studyai_tasks_v1";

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

const delay = (ms = 250) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

function isNetworkError(error) {
  return (
    error instanceof TypeError ||
    /failed to fetch|networkerror|network request failed|load failed/i.test(
      error?.message || ""
    )
  );
}

function readMockTasks() {
  if (typeof localStorage === "undefined") {
    return STARTER_TASKS.map((task) => ({ ...task }));
  }

  try {
    const saved = localStorage.getItem(MOCK_STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((task) => ({ ...task }));
      }
    }
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(STARTER_TASKS));
  } catch {
    // Fall back to starter tasks if storage is unavailable or corrupted
  }

  return STARTER_TASKS.map((task) => ({ ...task }));
}

function writeMockTasks(tasks) {
  if (typeof localStorage === "undefined") {
    return;
  }

  try {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export const getTasks = async (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  });
  const queryString = searchParams.toString();
  const endpoint = queryString ? `/tasks?${queryString}` : "/tasks";

  try {
    const response = await apiRequest(endpoint);
    return Array.isArray(response) ? response : response?.data ?? [];
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    await delay();
    let tasks = readMockTasks();

    if (params.status && params.status !== "all") {
      tasks = tasks.filter((task) => task.status === params.status);
    }
    if (params.subject) {
      tasks = tasks.filter((task) => task.subject === params.subject);
    }
    if (params.search) {
      const q = String(params.search).toLowerCase();
      tasks = tasks.filter(
        (task) =>
          task.title.toLowerCase().includes(q) ||
          task.subject.toLowerCase().includes(q)
      );
    }

    return tasks;
  }
};

export const getTaskById = async (id) => {
  try {
    const response = await apiRequest(`/tasks/${id}`);
    return response?.data ?? response;
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    await delay();
    const tasks = readMockTasks();
    const found = tasks.find((task) => task.id === id);

    if (!found) {
      throw new Error("Task not found");
    }

    return { ...found };
  }
};

export const createTask = async (data) => {
  try {
    const response = await apiRequest("/tasks", {
      method: "POST",
      body: data,
    });
    return response?.data ?? response;
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    await delay();
    const tasks = readMockTasks();
    const newTask = {
      id: data?.id || `task-${Date.now()}`,
      priority: "medium",
      status: "pending",
      ...data,
    };

    const nextTasks = [newTask, ...tasks];
    writeMockTasks(nextTasks);
    return { ...newTask };
  }
};

export const updateTask = async (id, data) => {
  try {
    const response = await apiRequest(`/tasks/${id}`, {
      method: "PATCH",
      body: data,
    });
    return response?.data ?? response;
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    await delay();
    const tasks = readMockTasks();
    const existing = tasks.find((task) => task.id === id);

    if (!existing) {
      throw new Error("Task not found");
    }

    const updatedTask = { ...existing, ...data, id: existing.id };
    const nextTasks = tasks.map((task) =>
      task.id === id ? updatedTask : task
    );
    writeMockTasks(nextTasks);
    return { ...updatedTask };
  }
};

export const deleteTask = async (id) => {
  try {
    return await apiRequest(`/tasks/${id}`, { method: "DELETE" });
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    await delay();
    const tasks = readMockTasks();
    const nextTasks = tasks.filter((task) => task.id !== id);

    if (nextTasks.length === tasks.length) {
      throw new Error("Task not found");
    }

    writeMockTasks(nextTasks);
    return { deleted: true, id };
  }
};

export const taskService = {
  getAll: getTasks,
  getById: getTaskById,
  create: createTask,
  update: updateTask,
  delete: deleteTask,
};
