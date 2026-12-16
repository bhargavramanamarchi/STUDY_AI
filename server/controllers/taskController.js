const { AppError } = require("../middleware/errorHandler");

// Temporary in-memory task store (replaced by MongoDB on Day 13)
const tasks = [
  {
    id: 1,
    userId: 1,
    title: "Review closures and async/await patterns",
    subject: "JavaScript",
    priority: "high",
    status: "completed",
    description: "Work through closure scope and Promise chaining exercises.",
    createdAt: "2026-12-10T09:00:00.000Z",
    updatedAt: "2026-12-10T11:00:00.000Z",
  },
  {
    id: 2,
    userId: 1,
    title: "Build reusable modal component with hooks",
    subject: "React",
    priority: "medium",
    status: "in-progress",
    description: "Support Escape key close and accessible dialog attributes.",
    createdAt: "2026-12-12T10:30:00.000Z",
    updatedAt: "2026-12-12T10:30:00.000Z",
  },
  {
    id: 3,
    userId: 1,
    title: "Set up Express router and middleware",
    subject: "Node.js",
    priority: "low",
    status: "pending",
    description: "Add request logging, validation, and centralized error handling.",
    createdAt: "2026-12-14T14:00:00.000Z",
    updatedAt: "2026-12-14T14:00:00.000Z",
  },
];

let nextId = 4;

const findUserTaskIndex = (rawId, userId) => {
  const numericId = Number.parseInt(rawId, 10);
  if (Number.isNaN(numericId)) {
    return -1;
  }
  return tasks.findIndex(
    (task) => task.id === numericId && task.userId === userId
  );
};

exports.getAllTasks = (req, res) => {
  const { status, priority, sort } = req.query;
  let result = tasks.filter((task) => task.userId === req.user.id);

  if (status) {
    result = result.filter((task) => task.status === status);
  }

  if (priority) {
    const normalizedPriority = String(priority).toLowerCase();
    result = result.filter((task) => task.priority === normalizedPriority);
  }

  if (sort === "newest" || sort === "desc" || sort === "date") {
    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (sort === "oldest" || sort === "asc") {
    result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }

  res.status(200).json({
    success: true,
    count: result.length,
    data: result,
  });
};

exports.getTaskById = (req, res, next) => {
  const taskIndex = findUserTaskIndex(req.params.id, req.user.id);
  if (taskIndex === -1) {
    return next(new AppError("Task not found", 404));
  }

  res.status(200).json({
    success: true,
    data: tasks[taskIndex],
  });
};

exports.createTask = (req, res) => {
  const { title, subject, priority, status, description } = req.body;
  const now = new Date().toISOString();

  const newTask = {
    id: nextId++,
    userId: req.user.id,
    title: title.trim(),
    subject:
      typeof subject === "string" && subject.trim() ? subject.trim() : "General",
    priority: priority || "medium",
    status: status || "pending",
    description: typeof description === "string" ? description.trim() : "",
    createdAt: now,
    updatedAt: now,
  };

  tasks.push(newTask);

  res.status(201).json({
    success: true,
    data: newTask,
  });
};

exports.replaceTask = (req, res, next) => {
  const taskIndex = findUserTaskIndex(req.params.id, req.user.id);
  if (taskIndex === -1) {
    return next(new AppError("Task not found", 404));
  }

  const existingTask = tasks[taskIndex];
  const { title, subject, priority, status, description } = req.body;

  const updatedTask = {
    id: existingTask.id,
    userId: existingTask.userId,
    title: title.trim(),
    subject:
      typeof subject === "string" && subject.trim() ? subject.trim() : "General",
    priority: priority || "medium",
    status: status || "pending",
    description: typeof description === "string" ? description.trim() : "",
    createdAt: existingTask.createdAt,
    updatedAt: new Date().toISOString(),
  };

  tasks[taskIndex] = updatedTask;

  res.status(200).json({
    success: true,
    data: updatedTask,
  });
};

exports.updateTask = (req, res, next) => {
  const taskIndex = findUserTaskIndex(req.params.id, req.user.id);
  if (taskIndex === -1) {
    return next(new AppError("Task not found", 404));
  }

  const allowedFields = ["title", "subject", "priority", "status", "description"];
  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] =
        typeof req.body[field] === "string"
          ? req.body[field].trim()
          : req.body[field];
    }
  }

  tasks[taskIndex] = {
    ...tasks[taskIndex],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  res.status(200).json({
    success: true,
    data: tasks[taskIndex],
  });
};

exports.deleteTask = (req, res, next) => {
  const taskIndex = findUserTaskIndex(req.params.id, req.user.id);
  if (taskIndex === -1) {
    return next(new AppError("Task not found", 404));
  }

  tasks.splice(taskIndex, 1);
  res.status(204).send();
};
