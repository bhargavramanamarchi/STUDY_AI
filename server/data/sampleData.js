// Sample student profile for StudyAI
const student = {
  id: 1,
  name: "Alice",
  email: "alice@example.com",
  enrolledSubjects: ["JavaScript", "React", "Node.js"],
  createdAt: "2026-11-15",
};

// Realistic study tasks with mixed statuses, priorities, and due dates
const tasks = [
  {
    id: 101,
    title: "Review closures and async/await patterns",
    subject: "JavaScript",
    status: "completed",
    priority: "high",
    dueDate: "2026-11-25",
  },
  {
    id: 102,
    title: "Build reusable modal component with hooks",
    subject: "React",
    status: "in-progress",
    priority: "high",
    dueDate: "2026-12-01",
  },
  {
    id: 103,
    title: "Set up Express router and middleware",
    subject: "Node.js",
    status: "pending",
    priority: "medium",
    dueDate: "2026-11-29",
  },
  {
    id: 104,
    title: "Practice array reduce and map exercises",
    subject: "JavaScript",
    status: "completed",
    priority: "low",
    dueDate: "2026-12-02",
  },
  {
    id: 105,
    title: "Read React context and state management docs",
    subject: "React",
    status: "pending",
    priority: "medium",
    dueDate: "2026-12-10",
  },
];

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

// Run checks and print outputs when executed directly
console.log(getStudentSummary(student, tasks));
console.log("\nPending Tasks:", getTasksByStatus(tasks, "pending"));
console.log("\nCompleted Tasks:", getTasksByStatus(tasks, "completed"));
console.log("\nIn-Progress Tasks:", getTasksByStatus(tasks, "in-progress"));
console.log("\nOverdue Tasks:", getOverdueTasks(tasks));
