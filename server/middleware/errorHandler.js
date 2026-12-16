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

  const statusCode = err.statusCode || (err.type === "entity.parse.failed" ? 400 : 500);

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

module.exports = {
  AppError,
  notFound,
  errorHandler,
};
