const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/database");
const requestLogger = require("./middleware/logger");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const taskRoutes = require("./routes/taskRoutes");
const authRoutes = require("./routes/authRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const statsRoutes = require("./routes/statsRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === "production";

const corsOrigin = process.env.CLIENT_URL || "http://localhost:5173";

// Built-in and custom middleware in execution order
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(requestLogger);

if (!isProduction) {
  app.get("/", (req, res) => {
    res.status(200).json({
      message: "Welcome to StudyAI API",
      version: "1.0.0",
    });
  });
}

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "StudyAI API",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/ai", aiRoutes);

// Serve built React frontend in production for all non-API routes
if (isProduction) {
  const clientDistPath = path.resolve(__dirname, "..", "client", "dist");
  app.use(express.static(clientDistPath));

  app.get("/{*splat}", (req, res, next) => {
    if (req.path.startsWith("/api")) {
      return next();
    }
    return res.sendFile(path.join(clientDistPath, "index.html"));
  });
}

// 404 and centralized error handling (must be registered last)
app.use(notFound);
app.use(errorHandler);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
