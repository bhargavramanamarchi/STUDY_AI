const mongoose = require("mongoose");
const Subject = require("../models/Subject");
const { AppError } = require("../middleware/errorHandler");

const assertValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid subject ID", 400);
  }
};

exports.getAllSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find({ user: req.user.id }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: subjects.length,
      data: subjects,
    });
  } catch (error) {
    next(error);
  }
};

exports.getSubjectById = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id);

    const subject = await Subject.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!subject) {
      return next(new AppError("Subject not found", 404));
    }

    res.status(200).json({
      success: true,
      data: subject,
    });
  } catch (error) {
    next(error);
  }
};

exports.createSubject = async (req, res, next) => {
  try {
    const { name, description, color } = req.body || {};

    const subject = await Subject.create({
      name: typeof name === "string" ? name.trim() : name,
      description: typeof description === "string" ? description.trim() : "",
      ...(typeof color === "string" && color.trim() && { color: color.trim() }),
      user: req.user.id,
    });

    res.status(201).json({
      success: true,
      data: subject,
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(
        new AppError("Subject with this name already exists", 409)
      );
    }
    next(error);
  }
};

exports.updateSubject = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id);

    const allowedFields = ["name", "description", "color"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body && req.body[field] !== undefined) {
        updates[field] =
          typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
      }
    }

    const subject = await Subject.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      updates,
      { new: true, runValidators: true }
    );

    if (!subject) {
      return next(new AppError("Subject not found", 404));
    }

    res.status(200).json({
      success: true,
      data: subject,
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(
        new AppError("Subject with this name already exists", 409)
      );
    }
    next(error);
  }
};

exports.deleteSubject = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id);

    const subject = await Subject.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!subject) {
      return next(new AppError("Subject not found", 404));
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
