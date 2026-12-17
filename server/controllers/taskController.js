const mongoose = require("mongoose");
const Task = require("../models/Task");
const { AppError } = require("../middleware/errorHandler");

const SORT_MAP = {
  newest: { createdAt: -1 },
  desc: { createdAt: -1 },
  oldest: { createdAt: 1 },
  asc: { createdAt: 1 },
  priority: { priority: 1 },
};

const assertValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid task ID", 400);
  }
};

exports.getAllTasks = async (req, res, next) => {
  try {
    const { status, priority, sort } = req.query;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Number.parseInt(req.query.limit, 10) || 10);
    const skip = (page - 1) * limit;

    const filter = { user: req.user.id };
    if (status) {
      filter.status = status;
    }
    if (priority) {
      filter.priority = String(priority).toLowerCase();
    }

    const sortOption = SORT_MAP[sort] || { createdAt: -1 };

    const [data, total] = await Promise.all([
      Task.find(filter).sort(sortOption).skip(skip).limit(limit),
      Task.countDocuments(filter),
    ]);

    const pages = total === 0 ? 0 : Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: data.length,
      total,
      pages,
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getTaskById = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id);

    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return next(new AppError("Task not found", 404));
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

exports.createTask = async (req, res, next) => {
  try {
    const { title, description, subject, status, priority, dueDate } = req.body;

    const task = await Task.create({
      title: typeof title === "string" ? title.trim() : title,
      description: typeof description === "string" ? description.trim() : "",
      subject:
        typeof subject === "string" && subject.trim()
          ? subject.trim()
          : "General",
      status: status || "pending",
      priority: priority || "medium",
      ...(dueDate !== undefined && { dueDate }),
      user: req.user.id,
    });

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

exports.replaceTask = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id);

    const { title, description, subject, status, priority, dueDate } = req.body;

    const replacement = {
      title: typeof title === "string" ? title.trim() : title,
      description: typeof description === "string" ? description.trim() : "",
      subject:
        typeof subject === "string" && subject.trim()
          ? subject.trim()
          : "General",
      status: status || "pending",
      priority: priority || "medium",
      dueDate: dueDate !== undefined ? dueDate : null,
    };

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      replacement,
      { new: true, runValidators: true }
    );

    if (!task) {
      return next(new AppError("Task not found", 404));
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id);

    const allowedFields = [
      "title",
      "description",
      "subject",
      "status",
      "priority",
      "dueDate",
    ];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] =
          typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
      }
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      updates,
      { new: true, runValidators: true }
    );

    if (!task) {
      return next(new AppError("Task not found", 404));
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id);

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return next(new AppError("Task not found", 404));
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
