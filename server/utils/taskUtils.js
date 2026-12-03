const PRIORITY_WEIGHTS = {
  low: 1,
  medium: 2,
  high: 3,
};

const VALID_SORT_KEYS = ["priority", "dueDate", "title"];
const VALID_SORT_ORDERS = ["asc", "desc"];

// Ensure a task list argument is a real array before iterating over it
const assertTaskArray = (tasks) => {
  if (!Array.isArray(tasks)) {
    throw new TypeError("Expected tasks to be an array");
  }
};

// Ensure a task argument is a non-null plain object with required fields
const assertValidTask = (task) => {
  if (typeof task !== "object" || task === null || Array.isArray(task)) {
    throw new TypeError("Expected task to be a non-null object");
  }

  const requiredFields = ["title", "priority", "status", "dueDate"];
  const missingFields = requiredFields.filter(
    (field) => typeof task[field] !== "string" || task[field].trim() === ""
  );

  if (missingFields.length > 0) {
    throw new Error(
      `Task is missing required string fields: ${missingFields.join(", ")}`
    );
  }
};

// Filter tasks using a predicate function without mutating the original list
const filterTasks = (tasks, criteria = () => true) => {
  assertTaskArray(tasks);

  if (typeof criteria !== "function") {
    throw new TypeError("Expected criteria to be a function");
  }

  return tasks.filter(criteria);
};

// Return a new sorted copy of tasks by priority, dueDate, or title
const sortTasks = (tasks, key = "priority", order = "asc") => {
  assertTaskArray(tasks);

  if (!VALID_SORT_KEYS.includes(key)) {
    throw new Error(
      `Invalid sort key "${key}". Must be one of: ${VALID_SORT_KEYS.join(", ")}`
    );
  }

  if (!VALID_SORT_ORDERS.includes(order)) {
    throw new Error(
      `Invalid sort order "${order}". Must be "asc" or "desc"`
    );
  }

  const direction = order === "asc" ? 1 : -1;

  return [...tasks].sort((a, b) => {
    let comparison = 0;

    if (key === "priority") {
      comparison =
        (PRIORITY_WEIGHTS[a.priority] || 0) -
        (PRIORITY_WEIGHTS[b.priority] || 0);
    } else if (key === "dueDate") {
      comparison = new Date(a.dueDate) - new Date(b.dueDate);
    } else if (key === "title") {
      comparison = a.title.localeCompare(b.title);
    }

    return comparison * direction;
  });
};

// Create an ID generator closure with an internal counter
const createTaskIdGenerator = (prefix = "task") => {
  if (typeof prefix !== "string" || prefix.trim() === "") {
    throw new TypeError("Expected prefix to be a non-empty string");
  }

  let count = 0;

  return () => {
    count += 1;
    return `${prefix}-${String(count).padStart(3, "0")}`;
  };
};

// Count tasks grouped by status and priority
const taskStats = (tasks) => {
  assertTaskArray(tasks);

  const byStatus = {};
  const byPriority = {};

  for (const task of tasks) {
    byStatus[task.status] = (byStatus[task.status] || 0) + 1;
    byPriority[task.priority] = (byPriority[task.priority] || 0) + 1;
  }

  return { byStatus, byPriority };
};

// Format a task into a readable single-line summary for console display
const formatTaskForDisplay = (task) => {
  assertValidTask(task);

  const idLabel =
    task.id !== undefined && task.id !== null ? `[${task.id}] ` : "";

  return `${idLabel}${task.title} | Status: ${task.status} | Priority: ${task.priority} | Due: ${task.dueDate}`;
};

// Create a logger closure that records task actions privately
const createTaskLogger = () => {
  const history = [];

  const log = (action, task, details = "") => {
    if (typeof action !== "string" || action.trim() === "") {
      throw new TypeError("Expected action to be a non-empty string");
    }

    if (typeof task !== "object" || task === null || Array.isArray(task)) {
      throw new TypeError("Expected task to be a non-null object");
    }

    if (typeof task.title !== "string" || task.title.trim() === "") {
      throw new Error("Expected task to have a valid title");
    }

    if (typeof details !== "string") {
      throw new TypeError("Expected details to be a string");
    }

    const entry = {
      action,
      taskId: task.id,
      title: task.title,
      details,
      timestamp: new Date().toISOString(),
    };

    history.push(entry);
    return entry;
  };

  const getHistory = () => [...history];

  return {
    log,
    getHistory,
  };
};

module.exports = {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  taskStats,
  formatTaskForDisplay,
  createTaskLogger,
};
