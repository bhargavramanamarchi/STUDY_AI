"use strict";

const assert = require("assert");
const sampleData = require("./sampleData");
const { createDatabase } = require("./database");
const {
  formatTaskResponse,
  formatTaskListResponse,
  groupTasksBySubject,
  formatStudentProfile,
} = require("../utils/transforms");

// 1. Verify sampleData is deeply frozen
assert.ok(Object.isFrozen(sampleData.student));
assert.ok(Object.isFrozen(sampleData.student.enrolledSubjects));
assert.ok(Object.isFrozen(sampleData.tasks));
assert.ok(sampleData.tasks.every((task) => Object.isFrozen(task)));
assert.throws(() => {
  sampleData.tasks[0].status = "hacked";
}, TypeError);
assert.throws(() => {
  sampleData.student.enrolledSubjects.push("Python");
}, TypeError);

const initialSnapshot = JSON.parse(JSON.stringify({
  student: sampleData.student,
  tasks: sampleData.tasks,
}));

// 2. Initialize database and verify getTask / getAllTasks
const db = createDatabase(sampleData);

const task1 = db.getTask("task-001");
assert.strictEqual(task1?.id, "task-001");
assert.strictEqual(task1?.subject, "JavaScript");
assert.strictEqual(db.getTask("task-999"), null);

// Mutating returned task must not mutate internal DB state
task1.title = "Mutated externally";
assert.strictEqual(
  db.getTask("task-001")?.title,
  "Review closures and async/await patterns"
);

// 3. Test addTask with defaults and unique ID generation
const addedTask = db.addTask({
  title: "Write Day 3 database tests",
  subject: "Node.js",
  priority: "high",
  dueDate: "2026-12-15",
});
assert.strictEqual(addedTask.id, "task-006");
assert.strictEqual(addedTask.status, "pending");
assert.strictEqual(addedTask.priority, "high");

const addedWithDefaults = db.addTask({
  title: "Review React hooks",
  subject: "React",
});
assert.strictEqual(addedWithDefaults.id, "task-007");
assert.strictEqual(addedWithDefaults.priority, "medium");
assert.strictEqual(addedWithDefaults.status, "pending");
assert.strictEqual(addedWithDefaults.dueDate, null);

// 4. Test getAllTasks filtering, sorting, and limit
const pendingByPriority = db.getAllTasks({
  status: "pending",
  sortBy: "priority",
});
assert.strictEqual(pendingByPriority.length, 4);
assert.strictEqual(pendingByPriority[0].id, "task-006");
assert.strictEqual(pendingByPriority[0].priority, "high");

const limitedReact = db.getAllTasks({
  subject: "React",
  sortBy: "title",
  limit: 2,
});
assert.strictEqual(limitedReact.length, 2);
assert.strictEqual(
  limitedReact[0].title,
  "Build reusable modal component with hooks"
);

const sortedByDueDate = db.getAllTasks({ sortBy: "dueDate" });
assert.strictEqual(sortedByDueDate[0].id, "task-001");
assert.strictEqual(sortedByDueDate[sortedByDueDate.length - 1].dueDate, null);

console.log("\n--- Pending Tasks Sorted by Priority ---");
console.log(pendingByPriority);

// 5. Test updateTask immutably
const updatedTask1 = db.updateTask("task-001", { status: "completed", priority: "low" });
assert.strictEqual(updatedTask1?.id, "task-001");
assert.strictEqual(updatedTask1?.status, "completed");
assert.strictEqual(updatedTask1?.priority, "low");
assert.strictEqual(db.getTask("task-001")?.priority, "low");
assert.strictEqual(db.updateTask("task-999", { status: "completed" }), null);

// 6. Test deleteTask
assert.strictEqual(db.deleteTask("task-007"), true);
assert.strictEqual(db.deleteTask("task-007"), false);
assert.strictEqual(db.getTask("task-007"), null);

// 7. Test getStats
const stats = db.getStats();
assert.deepStrictEqual(stats, {
  totalTasks: 6,
  tasksPerStatus: {
    pending: 3,
    "in-progress": 1,
    completed: 2,
  },
  tasksPerPriority: {
    high: 2,
    medium: 2,
    low: 2,
  },
  averageCompletionRate: 33.33,
  mostActiveSubject: "JavaScript",
});

// Empty DB stats edge case
const emptyDb = createDatabase();
assert.deepStrictEqual(emptyDb.getStats(), {
  totalTasks: 0,
  tasksPerStatus: { pending: 0, "in-progress": 0, completed: 0 },
  tasksPerPriority: { high: 0, medium: 0, low: 0 },
  averageCompletionRate: 0,
  mostActiveSubject: null,
});

console.log("\n--- Database Stats ---");
console.log(stats);

// 8. Test transforms.js
const formattedSingle = formatTaskResponse(db.getTask("task-003"));
assert.strictEqual(formattedSingle?.priorityBadge, "MEDIUM");
assert.strictEqual(formattedSingle?.isOverdue, true);

const fallbackFormatted = formatTaskResponse({});
assert.strictEqual(fallbackFormatted?.title, "Untitled Task");
assert.strictEqual(fallbackFormatted?.priorityBadge, "MEDIUM");
assert.strictEqual(fallbackFormatted?.isOverdue, false);
assert.strictEqual(formatTaskResponse(null), null);

const listResponse = formatTaskListResponse(db.getAllTasks({ status: "pending" }), {
  filter: "pending",
});
assert.strictEqual(listResponse.success, true);
assert.strictEqual(listResponse.count, 3);
assert.strictEqual(listResponse.meta.filter, "pending");
assert.ok(listResponse.data.every((item) => typeof item.priorityBadge === "string"));

const grouped = groupTasksBySubject(db.getAllTasks());
assert.strictEqual(grouped.JavaScript.length, 2);
assert.strictEqual(grouped.React.length, 2);
assert.strictEqual(grouped["Node.js"].length, 2);

const profile = formatStudentProfile(db.getStudent(), db.getAllTasks());
assert.strictEqual(profile.name, "Alice");
assert.strictEqual(profile.stats.totalTasks, 6);
assert.strictEqual(profile.stats.completed, 2);
assert.strictEqual(profile.stats.completionRate, 33.33);

console.log("\n--- Formatted Task List Response ---");
console.log(listResponse);

console.log("\n--- Grouped Tasks By Subject ---");
console.log(Object.keys(grouped));

console.log("\n--- Formatted Student Profile ---");
console.log(profile);

// 9. Verify original sampleData remains completely unmutated
assert.deepStrictEqual(
  JSON.parse(
    JSON.stringify({
      student: sampleData.student,
      tasks: sampleData.tasks,
    })
  ),
  initialSnapshot
);

console.log("\nAll Day 3 database and transform assertions passed!");
