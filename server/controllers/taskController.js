const mongoose = require("mongoose");
const Task = require("../models/Task");
const Subject = require("../models/Subject");
const { AppError } = require("../middleware/errorHandler");

const SORT_MAP = {
  newest: { createdAt: -1 },
  desc: { createdAt: -1 },
  oldest: { createdAt: 1 },
  asc: { createdAt: 1 },
  priority: { priority: 1 },
};

const SUBJECT_POPULATE_FIELDS = "name color description";

const assertValidObjectId = (id, label = "task ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}`, 400);
  }
};

const resolveOwnedSubject = async (subjectId, userId) => {
  if (subjectId === undefined || subjectId === null || subjectId === "") {
    return null;
  }

  assertValidObjectId(subjectId, "subject ID");

  const subjectDoc = await Subject.findOne({ _id: subjectId, user: userId });
  if (!subjectDoc) {
    throw new AppError("Subject not found or does not belong to user", 400);
  }

  return subjectDoc._id;
};

exports.getAllTasks = async (req, res, next) => {
  try {
    const { status, priority, sort, subject, startDate, endDate, dateField } =
      req.query;
    const searchTerm = String(req.query.search || req.query.q || "").trim();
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

    if (subject) {
      assertValidObjectId(subject, "subject ID");
      filter.subject = subject;
    }

    if (searchTerm) {
      filter.$text = { $search: searchTerm };
    }

    if (startDate || endDate) {
      const targetDateField = dateField === "dueDate" ? "dueDate" : "createdAt";
      const dateRange = {};

      if (startDate) {
        const parsedStart = new Date(startDate);
        if (Number.isNaN(parsedStart.getTime())) {
          throw new AppError("Invalid startDate", 400);
        }
        dateRange.$gte = parsedStart;
      }

      if (endDate) {
        const parsedEnd = new Date(endDate);
        if (Number.isNaN(parsedEnd.getTime())) {
          throw new AppError("Invalid endDate", 400);
        }
        dateRange.$lte = parsedEnd;
      }

      filter[targetDateField] = dateRange;
    }

    const useTextScoreSort = Boolean(searchTerm && !sort);
    const sortOption = useTextScoreSort
      ? { score: { $meta: "textScore" } }
      : SORT_MAP[sort] || { createdAt: -1 };

    let query = Task.find(filter);
    if (useTextScoreSort) {
      query = query.select({ score: { $meta: "textScore" } });
    }

    const [data, total] = await Promise.all([
      query
        .populate("subject", SUBJECT_POPULATE_FIELDS)
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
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
    }).populate("subject", SUBJECT_POPULATE_FIELDS);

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
    const validSubjectId = await resolveOwnedSubject(subject, req.user.id);

    const task = await Task.create({
      title: typeof title === "string" ? title.trim() : title,
      description: typeof description === "string" ? description.trim() : "",
      ...(validSubjectId && { subject: validSubjectId }),
      status: status || "pending",
      priority: priority || "medium",
      ...(dueDate !== undefined && { dueDate }),
      user: req.user.id,
    });

    await task.populate("subject", SUBJECT_POPULATE_FIELDS);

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
    const validSubjectId = await resolveOwnedSubject(subject, req.user.id);

    const replacement = {
      title: typeof title === "string" ? title.trim() : title,
      description: typeof description === "string" ? description.trim() : "",
      subject: validSubjectId,
      status: status || "pending",
      priority: priority || "medium",
      dueDate: dueDate !== undefined ? dueDate : null,
    };

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      replacement,
      { new: true, runValidators: true }
    ).populate("subject", SUBJECT_POPULATE_FIELDS);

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

    if (req.body.subject !== undefined) {
      updates.subject = await resolveOwnedSubject(req.body.subject, req.user.id);
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      updates,
      { new: true, runValidators: true }
    ).populate("subject", SUBJECT_POPULATE_FIELDS);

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
