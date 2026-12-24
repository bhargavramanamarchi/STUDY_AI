const OpenAI = require("openai");
const { AppError } = require("../middleware/errorHandler");
const {
  quizResponseSchema,
  recommendationsResponseSchema,
} = require("../schemas/aiSchemas");

const DEFAULT_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

function createAiError(message, statusCode, details) {
  const error = new AppError(message, statusCode);
  if (details !== undefined) {
    error.details = details;
  }
  return error;
}

function isMockMode() {
  const apiKey = process.env.OPENAI_API_KEY;
  return (
    process.env.AI_MOCK_MODE === "true" ||
    !apiKey ||
    !apiKey.trim() ||
    apiKey.trim() === "your_openai_api_key_here"
  );
}

function stripCodeFences(rawText) {
  const trimmed = String(rawText || "").trim();
  if (!trimmed.startsWith("```")) {
    return trimmed;
  }

  return trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

function parseAndValidateJson(rawContent, schema, label) {
  let parsed;
  try {
    parsed = JSON.parse(stripCodeFences(rawContent));
  } catch {
    throw createAiError(`AI returned malformed JSON for ${label}.`, 502, [
      { path: "response", message: "Response could not be parsed as JSON" },
    ]);
  }

  const validation = schema.safeParse(parsed);
  if (!validation.success) {
    const details = validation.error.issues.map((issue) => ({
      path: issue.path.join(".") || "root",
      message: issue.message,
    }));
    throw createAiError(
      `AI response failed schema validation for ${label}.`,
      502,
      details
    );
  }

  return validation.data;
}

function mapOpenAIError(error) {
  if (error instanceof AppError) {
    return error;
  }

  const status = error?.status;
  const code = error?.code;

  if (status === 429 || code === "rate_limit_exceeded") {
    return createAiError(
      "AI service rate limit exceeded. Please try again shortly.",
      429
    );
  }

  if (status === 401 || code === "invalid_api_key") {
    return createAiError("AI service authentication failed.", 502);
  }

  if (status === 400) {
    return createAiError("AI service rejected the request.", 400);
  }

  if (error?.name === "APIConnectionTimeoutError" || status === 504) {
    return createAiError("AI service request timed out. Please try again.", 504);
  }

  return createAiError("AI service is temporarily unavailable.", 502);
}

function formatCompletedTasks(completedTasks) {
  if (!Array.isArray(completedTasks) || completedTasks.length === 0) {
    return "None yet.";
  }

  return completedTasks
    .map((task) => {
      if (typeof task === "string") {
        return `- ${task}`;
      }
      const subjectLabel = task.subject ? ` (${task.subject})` : "";
      return `- ${task.title}${subjectLabel}`;
    })
    .join("\n");
}

function buildMockQuiz(topic, count) {
  const templates = [
    {
      question: `What is the primary purpose of studying ${topic}?`,
      options: [
        `To understand and apply core ${topic} concepts effectively`,
        `To avoid practicing problem solving`,
        `To replace all debugging tools`,
        `To skip foundational prerequisites`,
      ],
      correctIndex: 0,
      explanation: `Mastering ${topic} centers on understanding its core principles and applying them to real problems.`,
    },
    {
      question: `Which approach helps most when learning ${topic} for the first time?`,
      options: [
        `Memorizing syntax without running examples`,
        `Building small hands-on exercises and reviewing errors`,
        `Skipping documentation entirely`,
        `Studying only advanced edge cases`,
      ],
      correctIndex: 1,
      explanation: `Hands-on practice with feedback reinforces how ${topic} behaves in practice.`,
    },
    {
      question: `How can you verify your understanding of ${topic}?`,
      options: [
        `Explain the concept in your own words and solve a fresh problem`,
        `Re-read the title several times`,
        `Copy solutions without testing them`,
        `Avoid reviewing mistakes`,
      ],
      correctIndex: 0,
      explanation: `Teaching back and applying ${topic} to new scenarios reveals genuine mastery.`,
    },
    {
      question: `What is a common pitfall when applying ${topic} in a project?`,
      options: [
        `Keeping implementations simple and modular`,
        `Writing clear tests for edge cases`,
        `Ignoring assumptions, inputs, or boundary conditions`,
        `Reading error messages carefully`,
      ],
      correctIndex: 2,
      explanation: `Most bugs with ${topic} come from overlooked assumptions or unhandled edge cases.`,
    },
    {
      question: `What should you do after completing a ${topic} exercise?`,
      options: [
        `Delete your notes immediately`,
        `Reflect on key tradeoffs and schedule a spaced review`,
        `Never revisit the topic again`,
        `Skip checking alternative approaches`,
      ],
      correctIndex: 1,
      explanation: `Reviewing tradeoffs and revisiting ${topic} later improves long-term retention.`,
    },
  ];

  const questions = Array.from({ length: count }, (_, idx) => {
    const base = templates[idx % templates.length];
    return {
      ...base,
      question:
        idx < templates.length
          ? base.question
          : `[Practice ${idx + 1}] ${base.question}`,
    };
  });

  return { topic, questions };
}

function buildMockRecommendations(completedTasks, currentSubject) {
  const completedCount = Array.isArray(completedTasks)
    ? completedTasks.length
    : 0;

  return {
    subject: currentSubject,
    recommendations: [
      {
        title: `Review core ${currentSubject} fundamentals`,
        description: `Create a one-page cheat sheet covering the essential concepts and patterns in ${currentSubject}.`,
        priority: "high",
        estimatedMinutes: 30,
        reason:
          completedCount > 0
            ? `Builds directly on your ${completedCount} completed task(s) to reinforce retention.`
            : `Establishes a strong foundation before tackling harder ${currentSubject} exercises.`,
      },
      {
        title: `Solve 3 applied ${currentSubject} practice problems`,
        description: `Pick one easy, one medium, and one challenging problem focused on ${currentSubject} and test edge cases.`,
        priority: "medium",
        estimatedMinutes: 45,
        reason: `Active recall and problem solving close knowledge gaps faster than passive reading.`,
      },
      {
        title: `Build a mini ${currentSubject} reflection quiz`,
        description: `Write down 5 tricky questions from recent ${currentSubject} study notes and review them tomorrow.`,
        priority: "low",
        estimatedMinutes: 20,
        reason: `Spaced repetition strengthens long-term recall in ${currentSubject}.`,
      },
    ],
  };
}

function createAiService(options = {}) {
  const injectedClient = options.client || null;
  const forceMock =
    typeof options.useMock === "boolean" ? options.useMock : null;
  let cachedClient = injectedClient;

  const shouldUseMock = () =>
    forceMock !== null ? forceMock : injectedClient ? false : isMockMode();

  const getClient = () => {
    if (!cachedClient) {
      cachedClient = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }
    return cachedClient;
  };

  const getModel = () => options.model || process.env.OPENAI_MODEL || DEFAULT_MODEL;

  const explainTopic = async (topic, difficulty = "intermediate") => {
    if (shouldUseMock()) {
      return {
        topic,
        difficulty,
        explanation: `[Mock Mode] ${topic} (${difficulty}): Start by breaking ${topic} into its core inputs, process, and outputs. Practice with one small example first, trace how data flows step by step, and then apply it to a real StudyAI task to solidify your understanding.`,
        mode: "mock",
      };
    }

    try {
      const completion = await getClient().chat.completions.create({
        model: getModel(),
        messages: [
          {
            role: "system",
            content:
              "You are a clear, concise computer science tutor for students. Explain concepts accurately using structured prose and short examples.",
          },
          {
            role: "user",
            content: `Explain "${topic}" at a ${difficulty} level. Include a short practical example and 2–3 key takeaways.`,
          },
        ],
        temperature: 0.4,
      });

      const explanation = completion?.choices?.[0]?.message?.content?.trim();
      if (!explanation) {
        throw createAiError("AI returned an empty explanation.", 502);
      }

      return {
        topic,
        difficulty,
        explanation,
        mode: "openai",
      };
    } catch (error) {
      throw mapOpenAIError(error);
    }
  };

  const generateQuiz = async (topic, count = 5) => {
    if (shouldUseMock()) {
      const validated = parseAndValidateJson(
        JSON.stringify(buildMockQuiz(topic, count)),
        quizResponseSchema,
        "quiz"
      );
      return {
        ...validated,
        mode: "mock",
      };
    }

    try {
      const completion = await getClient().chat.completions.create({
        model: getModel(),
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You generate multiple-choice study quizzes. Return ONLY valid JSON matching: {"topic":"string","questions":[{"question":"string","options":["A","B","C","D"],"correctIndex":0,"explanation":"string"}]}. Each question must have exactly 4 non-empty options and correctIndex between 0 and 3.',
          },
          {
            role: "user",
            content: `Generate exactly ${count} multiple-choice quiz questions on "${topic}".`,
          },
        ],
        temperature: 0.5,
      });

      const rawContent = completion?.choices?.[0]?.message?.content;
      const validated = parseAndValidateJson(
        rawContent,
        quizResponseSchema,
        "quiz"
      );

      return {
        ...validated,
        mode: "openai",
      };
    } catch (error) {
      throw mapOpenAIError(error);
    }
  };

  const generateSummary = async (notes) => {
    if (shouldUseMock()) {
      const preview = notes.slice(0, 140).replace(/\s+/g, " ");
      return {
        summary: `[Mock Mode] Summary: Your notes (${notes.length} chars) cover: "${preview}${notes.length > 140 ? "..." : ""}". Key takeaway: distill these notes into core definitions, concrete examples, and follow-up review questions.`,
        mode: "mock",
      };
    }

    try {
      const completion = await getClient().chat.completions.create({
        model: getModel(),
        messages: [
          {
            role: "system",
            content:
              "You summarize student study notes into clear, well-structured key points, definitions, and action items.",
          },
          {
            role: "user",
            content: `Summarize these study notes concisely with bulleted key takeaways:\n\n${notes}`,
          },
        ],
        temperature: 0.3,
      });

      const summary = completion?.choices?.[0]?.message?.content?.trim();
      if (!summary) {
        throw createAiError("AI returned an empty summary.", 502);
      }

      return {
        summary,
        mode: "openai",
      };
    } catch (error) {
      throw mapOpenAIError(error);
    }
  };

  const recommendTasks = async (completedTasks = [], currentSubject) => {
    if (shouldUseMock()) {
      const validated = parseAndValidateJson(
        JSON.stringify(
          buildMockRecommendations(completedTasks, currentSubject)
        ),
        recommendationsResponseSchema,
        "task recommendations"
      );
      return {
        ...validated,
        mode: "mock",
      };
    }

    try {
      const taskHistory = formatCompletedTasks(completedTasks);
      const completion = await getClient().chat.completions.create({
        model: getModel(),
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You recommend next study tasks. Return ONLY valid JSON matching: {"subject":"string","recommendations":[{"title":"string","description":"string","priority":"low|medium|high","estimatedMinutes":30,"reason":"string"}]}. Provide 3 to 5 realistic tasks.',
          },
          {
            role: "user",
            content: `Current subject: ${currentSubject}\nCompleted tasks:\n${taskHistory}\n\nRecommend next study tasks.`,
          },
        ],
        temperature: 0.5,
      });

      const rawContent = completion?.choices?.[0]?.message?.content;
      const validated = parseAndValidateJson(
        rawContent,
        recommendationsResponseSchema,
        "task recommendations"
      );

      return {
        ...validated,
        mode: "openai",
      };
    } catch (error) {
      throw mapOpenAIError(error);
    }
  };

  return {
    explainTopic,
    generateQuiz,
    generateSummary,
    recommendTasks,
  };
}

const defaultService = createAiService();

module.exports = {
  ...defaultService,
  isMockMode,
  createAiService,
};
