const assert = require("assert");
const { tasks } = require("../data/sampleData");
const {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  taskStats,
  formatTaskForDisplay,
  createTaskLogger,
} = require("./taskUtils");

// 1. Test createTaskIdGenerator
const generateId = createTaskIdGenerator();
const firstId = generateId();
const secondId = generateId();
assert.strictEqual(firstId, "task-001");
assert.strictEqual(secondId, "task-002");

const customGenerator = createTaskIdGenerator("study");
assert.strictEqual(customGenerator(), "study-001");
assert.strictEqual(generateId(), "task-003");

console.log("\n--- ID Generator Output ---");
console.log("Generated IDs:", firstId, secondId);

// 2. Test filterTasks (without mutating input)
const originalSnapshot = tasks.map((task) => ({ ...task }));
const highPriorityTasks = filterTasks(tasks, (t) => t.priority === "high");
assert.strictEqual(highPriorityTasks.length, 2);
assert.ok(highPriorityTasks.every((t) => t.priority === "high"));

const allTasksCopy = filterTasks(tasks);
assert.strictEqual(allTasksCopy.length, tasks.length);
assert.notStrictEqual(allTasksCopy, tasks);
assert.deepStrictEqual(tasks, originalSnapshot);

console.log("\n--- High Priority Tasks ---");
console.log(highPriorityTasks);

// 3. Test sortTasks across all keys and directions (without mutating input)
const byPriorityAsc = sortTasks(tasks, "priority", "asc");
assert.deepStrictEqual(
  byPriorityAsc.map((t) => t.priority),
  ["low", "medium", "medium", "high", "high"]
);

const byPriorityDesc = sortTasks(tasks, "priority", "desc");
assert.deepStrictEqual(
  byPriorityDesc.map((t) => t.priority),
  ["high", "high", "medium", "medium", "low"]
);

// Default parameters should sort by priority ascending
assert.deepStrictEqual(sortTasks(tasks), byPriorityAsc);

const byDueDateAsc = sortTasks(tasks, "dueDate", "asc");
assert.deepStrictEqual(
  byDueDateAsc.map((t) => t.dueDate),
  ["2026-11-25", "2026-11-29", "2026-12-01", "2026-12-02", "2026-12-10"]
);

const byDueDateDesc = sortTasks(tasks, "dueDate", "desc");
assert.deepStrictEqual(
  byDueDateDesc.map((t) => t.dueDate),
  ["2026-12-10", "2026-12-02", "2026-12-01", "2026-11-29", "2026-11-25"]
);

const byTitleAsc = sortTasks(tasks, "title", "asc");
assert.strictEqual(
  byTitleAsc[0].title,
  "Build reusable modal component with hooks"
);
assert.strictEqual(
  byTitleAsc[byTitleAsc.length - 1].title,
  "Set up Express router and middleware"
);

const byTitleDesc = sortTasks(tasks, "title", "desc");
assert.strictEqual(
  byTitleDesc[0].title,
  "Set up Express router and middleware"
);
assert.strictEqual(
  byTitleDesc[byTitleDesc.length - 1].title,
  "Build reusable modal component with hooks"
);

// Original tasks array must remain unchanged
assert.deepStrictEqual(tasks, originalSnapshot);

console.log("\n--- Sorted by Due Date (asc) ---");
byDueDateAsc.forEach((t) => console.log(formatTaskForDisplay(t)));

// 4. Test taskStats with 3-task sample and full sampleData
const threeTaskSample = [
  { id: 1, title: "Task A", status: "pending", priority: "high", dueDate: "2026-12-05" },
  { id: 2, title: "Task B", status: "pending", priority: "medium", dueDate: "2026-12-06" },
  { id: 3, title: "Task C", status: "completed", priority: "medium", dueDate: "2026-12-07" },
];

const threeTaskStats = taskStats(threeTaskSample);
assert.deepStrictEqual(threeTaskStats, {
  byStatus: { pending: 2, completed: 1 },
  byPriority: { high: 1, medium: 2 },
});

const fullStats = taskStats(tasks);
assert.deepStrictEqual(fullStats, {
  byStatus: { completed: 2, "in-progress": 1, pending: 2 },
  byPriority: { high: 2, medium: 2, low: 1 },
});

assert.deepStrictEqual(taskStats([]), { byStatus: {}, byPriority: {} });

console.log("\n--- Task Stats (3-Task Sample) ---");
console.log(threeTaskStats);

// 5. Test formatTaskForDisplay
const formattedWithId = formatTaskForDisplay(tasks[0]);
assert.strictEqual(
  formattedWithId,
  "[task-001] Review closures and async/await patterns | Status: completed | Priority: high | Due: 2026-11-25"
);

const formattedWithoutId = formatTaskForDisplay({
  title: "Write unit tests",
  status: "pending",
  priority: "medium",
  dueDate: "2026-12-12",
});
assert.strictEqual(
  formattedWithoutId,
  "Write unit tests | Status: pending | Priority: medium | Due: 2026-12-12"
);

console.log("\n--- Formatted Task Display ---");
console.log(formattedWithId);
console.log(formattedWithoutId);

// 6. Test createTaskLogger
const logger = createTaskLogger();
logger.log("added", tasks[0], "Created initial JavaScript task");
logger.log("updated", tasks[1], "Changed priority to high");
logger.log("deleted", tasks[3]);

const logHistory = logger.getHistory();
assert.strictEqual(logHistory.length, 3);
assert.strictEqual(logHistory[0].action, "added");
assert.strictEqual(logHistory[0].taskId, "task-001");
assert.strictEqual(logHistory[0].title, tasks[0].title);
assert.strictEqual(logHistory[0].details, "Created initial JavaScript task");
assert.ok(!Number.isNaN(Date.parse(logHistory[0].timestamp)));

assert.strictEqual(logHistory[1].action, "updated");
assert.strictEqual(logHistory[2].action, "deleted");
assert.strictEqual(logHistory[2].details, "");

// Mutating returned history array must not affect internal private state
logHistory.push({ action: "tampered" });
assert.strictEqual(logger.getHistory().length, 3);

console.log("\n--- Task Logger History ---");
console.log(logger.getHistory());

// 7. Test error handling for invalid inputs
assert.throws(() => filterTasks("not-an-array"), TypeError);
assert.throws(() => filterTasks(tasks, "not-a-function"), TypeError);

assert.throws(() => sortTasks(null), TypeError);
assert.throws(() => sortTasks(tasks, "invalidKey", "asc"), Error);
assert.throws(() => sortTasks(tasks, "priority", "sideways"), Error);

assert.throws(() => createTaskIdGenerator(""), TypeError);
assert.throws(() => createTaskIdGenerator(123), TypeError);

assert.throws(() => taskStats({}), TypeError);

assert.throws(() => formatTaskForDisplay(null), TypeError);
assert.throws(() => formatTaskForDisplay([]), TypeError);
assert.throws(() => formatTaskForDisplay({ title: "Incomplete" }), Error);

assert.throws(() => logger.log("", tasks[0]), TypeError);
assert.throws(() => logger.log("added", null), TypeError);
assert.throws(() => logger.log("added", { id: 1 }), Error);
assert.throws(() => logger.log("added", tasks[0], 42), TypeError);

console.log("\nAll Day 2 taskUtils assertions passed!");
