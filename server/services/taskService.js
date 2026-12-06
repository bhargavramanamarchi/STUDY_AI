const sampleData = require("../data/sampleData");
const { createDatabase } = require("../data/database");
const {
  formatTaskResponse,
  formatStudentProfile,
} = require("../utils/transforms");

const VALID_PRIORITIES = ["high", "medium", "low"];
const VALID_STATUSES = ["pending", "in-progress", "completed"];

const getRandomDelay = (min = 200, max = 500) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

// Simulate async network/database latency using a Promise wrapper around setTimeout
const delay = (ms = getRandomDelay()) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

// Race a promise against a timeout and always clear the timer once settled
const fetchWithTimeout = async (promise, ms) => {
  if (!promise || typeof promise.then !== "function") {
    throw new TypeError("Expected first argument to be a Promise");
  }

  if (typeof ms !== "number" || !Number.isFinite(ms) || ms <= 0) {
    throw new TypeError("Timeout duration must be a positive number");
  }

  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`Operation timed out after ${ms}ms`));
    }, ms);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId);
  }
};

const isPlainObject = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const validateTaskId = (id) => {
  if (typeof id !== "string" || id.trim() === "") {
    throw new Error("Task ID must be a non-empty string");
  }
};

const validateStudentId = (studentId) => {
  const isValidString =
    typeof studentId === "string" && studentId.trim() !== "";
  const isValidNumber =
    typeof studentId === "number" && Number.isFinite(studentId);

  if (!isValidString && !isValidNumber) {
    throw new Error("Student ID must be a non-empty string or valid number");
  }
};

const validateCreateTaskInput = (taskData) => {
  if (!isPlainObject(taskData)) {
    throw new Error("Task data must be a valid object");
  }

  const { title, subject, priority, status } = taskData;

  if (typeof title !== "string" || title.trim() === "") {
    throw new Error("Task title is required and must be a non-empty string");
  }

  if (typeof subject !== "string" || subject.trim() === "") {
    throw new Error("Task subject is required and must be a non-empty string");
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    throw new Error(
      `Invalid priority "${priority}". Must be one of: ${VALID_PRIORITIES.join(", ")}`
    );
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new Error(
      `Invalid status "${status}". Must be one of: ${VALID_STATUSES.join(", ")}`
    );
  }
};

const validateUpdateTaskInput = (updates) => {
  if (!isPlainObject(updates)) {
    throw new Error("Updates must be a valid object");
  }

  const { title, subject, priority, status } = updates;

  if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
    throw new Error("Task title must be a non-empty string");
  }

  if (
    subject !== undefined &&
    (typeof subject !== "string" || subject.trim() === "")
  ) {
    throw new Error("Task subject must be a non-empty string");
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    throw new Error(
      `Invalid priority "${priority}". Must be one of: ${VALID_PRIORITIES.join(", ")}`
    );
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new Error(
      `Invalid status "${status}". Must be one of: ${VALID_STATUSES.join(", ")}`
    );
  }
};

// Build an async task service bound to a database instance
const createTaskService = (database = createDatabase(sampleData)) => {
  const getTaskById = async (id) => {
    validateTaskId(id);

    try {
      await delay();
      const task = database.getTask(id);

      if (!task) {
        throw new Error("Task not found");
      }

      return formatTaskResponse(task);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(`Failed to fetch task "${id}": ${String(error)}`);
    }
  };

  const createTask = async (taskData) => {
    validateCreateTaskInput(taskData);

    try {
      await delay();
      const createdTask = database.addTask(taskData);
      return formatTaskResponse(createdTask);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(`Failed to create task: ${String(error)}`);
    }
  };

  const getAllTasks = async (filters = {}) => {
    if (!isPlainObject(filters)) {
      throw new Error("Filters must be a valid object");
    }

    try {
      await delay();
      const tasks = database.getAllTasks(filters);
      return tasks.map(formatTaskResponse);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(`Failed to fetch tasks: ${String(error)}`);
    }
  };

  const updateTask = async (id, updates) => {
    validateTaskId(id);
    validateUpdateTaskInput(updates);

    try {
      await delay();
      const updatedTask = database.updateTask(id, updates);

      if (!updatedTask) {
        throw new Error("Task not found");
      }

      return formatTaskResponse(updatedTask);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(`Failed to update task "${id}": ${String(error)}`);
    }
  };

  const deleteTask = async (id) => {
    validateTaskId(id);

    try {
      await delay();
      const deleted = database.deleteTask(id);

      if (!deleted) {
        throw new Error("Task not found");
      }

      return true;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(`Failed to delete task "${id}": ${String(error)}`);
    }
  };

  const getDashboardData = async (studentId) => {
    validateStudentId(studentId);

    const fetchStudent = async () => {
      await delay(getRandomDelay(300, 450));
      const student = database.getStudent();

      if (!student || student.id !== studentId) {
        throw new Error("Student not found");
      }

      return student;
    };

    const fetchTasks = async () => {
      await delay(getRandomDelay(300, 450));
      return database.getAllTasks().map(formatTaskResponse);
    };

    const fetchStats = async () => {
      await delay(getRandomDelay(300, 450));
      return database.getStats();
    };

    try {
      const [rawStudent, tasks, stats] = await Promise.all([
        fetchStudent(),
        fetchTasks(),
        fetchStats(),
      ]);

      return {
        student: formatStudentProfile(rawStudent, tasks),
        tasks,
        stats,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(`Failed to load dashboard data: ${String(error)}`);
    }
  };

  return {
    fetchWithTimeout,
    getTaskById,
    createTask,
    getAllTasks,
    updateTask,
    deleteTask,
    getDashboardData,
  };
};

const defaultDb = createDatabase(sampleData);
const defaultService = createTaskService(defaultDb);

module.exports = {
  ...defaultService,
  delay,
  createTaskService,
};
