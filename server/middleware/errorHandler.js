class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

function notFound(req, res, next) {
  const err = new AppError(`Not Found: ${req.originalUrl}`, 404);
  next(err);
}

// 4-parameter Express error handler
function errorHandler(err, req, res, _next) {
  console.error("Error:", err.message);

  let statusCode =
    err.statusCode || (err.type === "entity.parse.failed" ? 400 : 500);
  let message = err.message || "Internal Server Error";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0] || "field";
    message = `Duplicate value for ${duplicateField}`;
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

module.exports = {
  AppError,
  notFound,
  errorHandler,
};
