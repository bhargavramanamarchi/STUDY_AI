// Recursively freeze objects and arrays so initial sample data cannot be mutated
const deepFreeze = (value) => {
  if (value === null || typeof value !== "object") {
    return value;
  }

  Object.keys(value).forEach((key) => {
    deepFreeze(value[key]);
  });

  return Object.freeze(value);
};

// Sample student profile for StudyAI
const student = deepFreeze({
  id: 1,
  name: "Alice",
  email: "alice@example.com",
  enrolledSubjects: ["JavaScript", "React", "Node.js"],
  createdAt: "2026-11-15",
});

// Realistic study tasks with mixed statuses, priorities, and due dates
const tasks = deepFreeze([
  {
    id: "task-001",
    title: "Review closures and async/await patterns",
    subject: "JavaScript",
    status: "completed",
    priority: "high",
    dueDate: "2026-11-25",
  },
  {
    id: "task-002",
    title: "Build reusable modal component with hooks",
    subject: "React",
    status: "in-progress",
    priority: "high",
    dueDate: "2026-12-01",
  },
  {
    id: "task-003",
    title: "Set up Express router and middleware",
    subject: "Node.js",
    status: "pending",
    priority: "medium",
    dueDate: "2026-11-29",
  },
  {
    id: "task-004",
    title: "Practice array reduce and map exercises",
    subject: "JavaScript",
    status: "completed",
    priority: "low",
    dueDate: "2026-12-02",
  },
  {
    id: "task-005",
    title: "Read React context and state management docs",
    subject: "React",
    status: "pending",
    priority: "medium",
    dueDate: "2026-12-10",
  },
]);

// Filter tasks by a given status using strict equality
const getTasksByStatus = (taskList, status) => {
  return taskList.filter((task) => task.status === status);
};

// Build a readable multi-line summary of the student and their task counts
const getStudentSummary = (studentInfo, taskList) => {
  const pendingCount = getTasksByStatus(taskList, "pending").length;
  const completedCount = getTasksByStatus(taskList, "completed").length;
  const inProgressCount = getTasksByStatus(taskList, "in-progress").length;

  return `Student: ${studentInfo.name} (${studentInfo.email})
Enrolled in: ${studentInfo.enrolledSubjects.join(", ")}
Total Tasks: ${taskList.length} | Pending: ${pendingCount} | Completed: ${completedCount} | In-Progress: ${inProgressCount}`;
};

// Return incomplete tasks whose due date has already passed
const getOverdueTasks = (taskList) => {
  const today = new Date();

  return taskList.filter((task) => {
    const isPastDue = new Date(task.dueDate) < today;
    const isNotCompleted = task.status !== "completed";
    return isPastDue && isNotCompleted;
  });
};

module.exports = {
  student,
  tasks,
  getTasksByStatus,
  getStudentSummary,
  getOverdueTasks,
};

// Run checks and print outputs only when executed directly
if (require.main === module) {
  console.log(getStudentSummary(student, tasks));
  console.log("\nPending Tasks:", getTasksByStatus(tasks, "pending"));
  console.log("\nCompleted Tasks:", getTasksByStatus(tasks, "completed"));
  console.log("\nIn-Progress Tasks:", getTasksByStatus(tasks, "in-progress"));
  console.log("\nOverdue Tasks:", getOverdueTasks(tasks));
}
