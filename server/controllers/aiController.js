const aiService = require("../services/aiService");
const {
  explainRequestSchema,
  quizRequestSchema,
  summaryRequestSchema,
  recommendRequestSchema,
} = require("../schemas/aiSchemas");

function validateBody(schema, body) {
  const result = schema.safeParse(body && typeof body === "object" ? body : {});
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      path: issue.path.join(".") || "body",
      message: issue.message,
    }));
    return { ok: false, details };
  }
  return { ok: true, data: result.data };
}

// Send safe AI error responses without leaking secrets or stack traces
function sendAiError(res, error) {
  const statusCode = error?.statusCode || 500;
  const message =
    statusCode >= 500 && !error?.isOperational
      ? "AI service encountered an unexpected error."
      : error?.message || "AI request failed.";

  res.status(statusCode).json({
    success: false,
    message,
    ...(error?.details ? { details: error.details } : {}),
  });
}

exports.explain = async (req, res) => {
  const validation = validateBody(explainRequestSchema, req.body);
  if (!validation.ok) {
    return res.status(400).json({
      success: false,
      message: "Invalid request payload",
      details: validation.details,
    });
  }

  try {
    const data = await aiService.explainTopic(
      validation.data.topic,
      validation.data.difficulty
    );
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return sendAiError(res, error);
  }
};

exports.quiz = async (req, res) => {
  const validation = validateBody(quizRequestSchema, req.body);
  if (!validation.ok) {
    return res.status(400).json({
      success: false,
      message: "Invalid request payload",
      details: validation.details,
    });
  }

  try {
    const data = await aiService.generateQuiz(
      validation.data.topic,
      validation.data.count
    );
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return sendAiError(res, error);
  }
};

exports.summary = async (req, res) => {
  const validation = validateBody(summaryRequestSchema, req.body);
  if (!validation.ok) {
    return res.status(400).json({
      success: false,
      message: "Invalid request payload",
      details: validation.details,
    });
  }

  try {
    const data = await aiService.generateSummary(validation.data.notes);
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return sendAiError(res, error);
  }
};

exports.recommend = async (req, res) => {
  const validation = validateBody(recommendRequestSchema, req.body);
  if (!validation.ok) {
    return res.status(400).json({
      success: false,
      message: "Invalid request payload",
      details: validation.details,
    });
  }

  try {
    const data = await aiService.recommendTasks(
      validation.data.completedTasks,
      validation.data.currentSubject
    );
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return sendAiError(res, error);
  }
};
