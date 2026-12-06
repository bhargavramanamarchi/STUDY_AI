const assert = require("assert/strict");
const { performance } = require("perf_hooks");
const sampleData = require("../data/sampleData");
const {
  delay,
  fetchWithTimeout,
  getTaskById,
  createTask,
  getAllTasks,
  updateTask,
  deleteTask,
  getDashboardData,
} = require("./taskService");

const runTests = async () => {
  // 1. getTaskById resolves with expected task after simulated 200-500ms delay
  const t1Start = performance.now();
  const task1 = await getTaskById("task-001");
  const t1Elapsed = performance.now() - t1Start;

  assert.equal(task1.id, "task-001");
  assert.equal(task1.title, "Review closures and async/await patterns");
  assert.equal(task1.priorityBadge, "HIGH");
  assert.ok(t1Elapsed >= 180 && t1Elapsed < 700, `Expected ~200-500ms, got ${t1Elapsed.toFixed(1)}ms`);
  console.log(`getTaskById("task-001") resolved in ${t1Elapsed.toFixed(1)}ms`);

  // 2. getTaskById rejects on missing or invalid IDs
  await assert.rejects(() => getTaskById("non-existent-id"), {
    message: "Task not found",
  });
  await assert.rejects(() => getTaskById(""), {
    message: "Task ID must be a non-empty string",
  });

  // 3. createTask rejects immediately on invalid input before any async delay
  const invalidStart = performance.now();
  await assert.rejects(
    () => createTask({ subject: "React" }),
    { message: "Task title is required and must be a non-empty string" }
  );
  await assert.rejects(
    () => createTask({ title: "Test", subject: "React", priority: "urgent" }),
    /Invalid priority/
  );
  await assert.rejects(
    () => createTask({ title: "Test", subject: "React", status: "archived" }),
    /Invalid status/
  );
  const invalidElapsed = performance.now() - invalidStart;
  assert.ok(invalidElapsed < 50, `Expected immediate validation failure, took ${invalidElapsed.toFixed(1)}ms`);
  console.log(`createTask() invalid input rejected immediately in ${invalidElapsed.toFixed(2)}ms`);

  // 4. createTask resolves with new formatted task on valid input
  const created = await createTask({
    title: "Implement async task service",
    subject: "Node.js",
    priority: "high",
    dueDate: "2026-12-18",
  });
  assert.equal(created.id, "task-006");
  assert.equal(created.status, "pending");
  assert.equal(created.priorityBadge, "HIGH");

  // 5. Supporting async CRUD: getAllTasks, updateTask, deleteTask
  const pendingTasks = await getAllTasks({ status: "pending", sortBy: "priority" });
  assert.equal(pendingTasks.length, 3);
  assert.equal(pendingTasks[0].id, "task-006");

  const updated = await updateTask("task-006", { status: "completed" });
  assert.equal(updated.status, "completed");
  assert.equal(updated.isOverdue, false);

  await assert.rejects(() => updateTask("task-999", { status: "completed" }), {
    message: "Task not found",
  });

  const deleted = await deleteTask("task-006");
  assert.equal(deleted, true);
  await assert.rejects(() => deleteTask("task-006"), {
    message: "Task not found",
  });

  // 6. getDashboardData runs 3 fetches in parallel (< 700ms)
  const dashStart = performance.now();
  const dashboard = await getDashboardData(sampleData.student.id);
  const dashElapsed = performance.now() - dashStart;

  assert.equal(dashboard.student.id, sampleData.student.id);
  assert.equal(dashboard.student.name, "Alice");
  assert.equal(dashboard.tasks.length, 5);
  assert.equal(dashboard.stats.totalTasks, 5);
  assert.equal(dashboard.stats.averageCompletionRate, 40);
  assert.ok(dashElapsed < 700, `Expected parallel execution < 700ms, got ${dashElapsed.toFixed(1)}ms`);
  console.log(`getDashboardData(${sampleData.student.id}) completed in ${dashElapsed.toFixed(1)}ms (parallel)`);

  await assert.rejects(() => getDashboardData("wrong-student"), {
    message: "Student not found",
  });

  // 7. fetchWithTimeout resolves fast promises and rejects slow promises
  const fastAsyncResult = await fetchWithTimeout(
    (async () => {
      await delay(50);
      return "async-ok";
    })(),
    300
  );
  assert.equal(fastAsyncResult, "async-ok");

  await assert.rejects(
    () => fetchWithTimeout(delay(300), 50),
    { message: "Operation timed out after 50ms" }
  );

  console.log("fetchWithTimeout() passed both resolve and timeout checks");
  console.log("\nAll Day 4 taskService async assertions passed!");
};

(async () => {
  try {
    await runTests();
  } catch (error) {
    console.error("Test run failed:", error);
    process.exit(1);
  }
})();
