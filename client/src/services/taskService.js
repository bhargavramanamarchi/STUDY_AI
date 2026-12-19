import { apiRequest } from "./api.js";

const MOCK_STORAGE_KEY = "studyai_tasks_v1";
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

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

function normalizeTask(task) {
  if (!task || typeof task !== "object") {
    return task;
  }

  const subjectObj =
    typeof task.subject === "object" && task.subject !== null
      ? task.subject
      : null;

  return {
    ...task,
    id: task._id ?? task.id,
    subject: subjectObj ? subjectObj.name : task.subject || "General",
    subjectData: subjectObj,
  };
}

async function resolveSubjectIdForApi(subjectInput) {
  if (subjectInput === undefined) {
    return undefined;
  }
  if (subjectInput === null || subjectInput === "") {
    return null;
  }
  if (typeof subjectInput === "object" && subjectInput._id) {
    return subjectInput._id;
  }

  const trimmed = String(subjectInput).trim();
  if (!trimmed) {
    return null;
  }
  if (OBJECT_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  const subjectsResponse = await apiRequest("/subjects");
  const existingSubjects = Array.isArray(subjectsResponse?.data)
    ? subjectsResponse.data
    : [];

  const matched = existingSubjects.find(
    (item) => item.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (matched) {
    return matched._id;
  }

  const createdSubject = await apiRequest("/subjects", {
    method: "POST",
    body: { name: trimmed },
  });
  return createdSubject?.data?._id ?? createdSubject?._id;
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
    const rawList = Array.isArray(response) ? response : response?.data ?? [];
    return rawList.map(normalizeTask);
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
    return normalizeTask(response?.data ?? response);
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
    const { id: _localId, subjectData: _subjectData, ...rest } = data || {};
    const subjectId = await resolveSubjectIdForApi(rest.subject);
    const payload = {
      ...rest,
      ...(subjectId ? { subject: subjectId } : {}),
    };
    if (!subjectId) {
      delete payload.subject;
    }

    const response = await apiRequest("/tasks", {
      method: "POST",
      body: payload,
    });
    return normalizeTask(response?.data ?? response);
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
    const {
      id: _localId,
      _id,
      subjectData: _subjectData,
      user: _user,
      createdAt: _createdAt,
      updatedAt: _updatedAt,
      ...rest
    } = data || {};

    const payload = { ...rest };
    if (rest.subject !== undefined) {
      const subjectId = await resolveSubjectIdForApi(rest.subject);
      payload.subject = subjectId;
    }

    const response = await apiRequest(`/tasks/${id}`, {
      method: "PATCH",
      body: payload,
    });
    return normalizeTask(response?.data ?? response);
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
