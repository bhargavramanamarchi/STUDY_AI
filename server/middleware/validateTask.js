const VALID_PRIORITIES = ["low", "medium", "high"];
const VALID_STATUSES = ["pending", "in-progress", "completed"];

function validateTask(req, res, next) {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const { title, priority, status } = body;
  const requiresTitle = req.method === "POST" || req.method === "PUT";

  if (requiresTitle || title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title is required and must be a non-empty string",
      });
    }

    if (title.trim().length > 200) {
      return res.status(400).json({
        success: false,
        message: "Title must be 200 characters or fewer",
      });
    }
  }

  if (priority !== undefined) {
    if (typeof priority !== "string") {
      return res.status(400).json({
        success: false,
        message: 'Priority must be one of "low", "medium", or "high"',
      });
    }

    const normalizedPriority = priority.trim().toLowerCase();
    if (!VALID_PRIORITIES.includes(normalizedPriority)) {
      return res.status(400).json({
        success: false,
        message: 'Priority must be one of "low", "medium", or "high"',
      });
    }

    req.body.priority = normalizedPriority;
  }

  if (status !== undefined) {
    if (typeof status !== "string" || !VALID_STATUSES.includes(status.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Status must be one of "pending", "in-progress", or "completed"',
      });
    }

    req.body.status = status.trim();
  }

  next();
}

validateTask.validateTask = validateTask;

module.exports = validateTask;
