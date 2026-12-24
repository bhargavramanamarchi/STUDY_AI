const { z } = require("zod");

const difficultySchema = z.enum(["beginner", "intermediate", "advanced"]);
const prioritySchema = z.enum(["low", "medium", "high"]);

// Output schemas for validating structured LLM responses
const quizQuestionSchema = z.object({
  question: z.string().trim().min(1),
  options: z.array(z.string().trim().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().trim().min(1),
});

const quizResponseSchema = z.object({
  topic: z.string().trim().min(1),
  questions: z.array(quizQuestionSchema).min(1).max(20),
});

const taskRecommendationSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(1000),
  priority: prioritySchema,
  estimatedMinutes: z.number().int().min(5).max(480),
  reason: z.string().trim().min(1),
});

const recommendationsResponseSchema = z.object({
  subject: z.string().trim().min(1),
  recommendations: z.array(taskRecommendationSchema).min(1).max(10),
});

// Input schemas for validating incoming API request bodies
const explainRequestSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(2, "Topic must be at least 2 characters")
    .max(150, "Topic cannot exceed 150 characters"),
  difficulty: difficultySchema.optional().default("intermediate"),
});

const quizRequestSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(2, "Topic must be at least 2 characters")
    .max(150, "Topic cannot exceed 150 characters"),
  count: z.coerce
    .number()
    .int("Count must be a whole number")
    .min(1, "Count must be at least 1")
    .max(10, "Count cannot exceed 10")
    .optional()
    .default(5),
});

const summaryRequestSchema = z.object({
  notes: z
    .string()
    .trim()
    .min(10, "Notes must be at least 10 characters")
    .max(15000, "Notes cannot exceed 15000 characters"),
});

const completedTaskItemSchema = z.union([
  z.string().trim().min(1).max(200),
  z.object({
    title: z.string().trim().min(1).max(200),
    subject: z.string().trim().max(100).optional(),
    description: z.string().trim().max(1000).optional(),
  }),
]);

const recommendRequestSchema = z.object({
  completedTasks: z.array(completedTaskItemSchema).max(50).optional().default([]),
  currentSubject: z
    .string()
    .trim()
    .min(1, "Current subject is required")
    .max(100, "Current subject cannot exceed 100 characters"),
});

module.exports = {
  difficultySchema,
  prioritySchema,
  quizQuestionSchema,
  quizResponseSchema,
  taskRecommendationSchema,
  recommendationsResponseSchema,
  explainRequestSchema,
  quizRequestSchema,
  summaryRequestSchema,
  recommendRequestSchema,
};
