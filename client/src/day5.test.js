import assert from "node:assert/strict";
import { API_BASE, apiClient } from "./services/api.js";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "./services/taskService.js";

const originalFetch = globalThis.fetch;
const originalLocalStorage = globalThis.localStorage;

const createMockResponse = ({ ok = true, status = 200, body = {} } = {}) => ({
  ok,
  status,
  json: async () => {
    if (body instanceof Error) {
      throw body;
    }
    return body;
  },
});

const runTests = async () => {
  try {
    assert.equal(API_BASE, "http://localhost:5000/api");

    // 1. Auth header, header merging, and JSON serialization
    let capturedCall = null;
    globalThis.localStorage = {
      getItem: (key) => (key === "token" ? "jwt-secret-123" : null),
    };
    globalThis.fetch = async (url, config) => {
      capturedCall = { url, config };
      return createMockResponse({
        ok: true,
        status: 200,
        body: { ok: true },
      });
    };

    const result = await apiClient("/tasks", {
      method: "POST",
      headers: { "X-Custom": "studyai" },
      body: { title: "Test Task", priority: "high" },
    });

    assert.deepEqual(result, { ok: true });
    assert.equal(capturedCall.url, "http://localhost:5000/api/tasks");
    assert.equal(capturedCall.config.method, "POST");
    assert.equal(
      capturedCall.config.headers["Content-Type"],
      "application/json"
    );
    assert.equal(
      capturedCall.config.headers.Authorization,
      "Bearer jwt-secret-123"
    );
    assert.equal(capturedCall.config.headers["X-Custom"], "studyai");
    assert.equal(
      capturedCall.config.body,
      JSON.stringify({ title: "Test Task", priority: "high" })
    );

    // 2. Omit Authorization header when localStorage is undefined
    delete globalThis.localStorage;
    await apiClient("/tasks");
    assert.equal(capturedCall.config.headers.Authorization, undefined);

    // 3. HTTP 204 returns null
    globalThis.fetch = async (url, config) => {
      capturedCall = { url, config };
      return createMockResponse({ ok: true, status: 204 });
    };
    const noContent = await apiClient("/tasks/task-001", { method: "DELETE" });
    assert.equal(noContent, null);

    // 4. HTTP 404 throws server JSON error message
    globalThis.fetch = async () =>
      createMockResponse({
        ok: false,
        status: 404,
        body: { message: "Task not found" },
      });
    await assert.rejects(() => apiClient("/tasks/missing"), {
      message: "Task not found",
    });

    // 5. HTTP 500 with invalid JSON falls back to "API Error: 500"
    globalThis.fetch = async () =>
      createMockResponse({
        ok: false,
        status: 500,
        body: new SyntaxError("Unexpected token"),
      });
    await assert.rejects(() => apiClient("/tasks"), {
      message: "API Error: 500",
    });

    // 6. Verify all 4 taskService exports
    const calls = [];
    globalThis.fetch = async (url, config) => {
      calls.push({ url, config });
      if (config.method === "DELETE") {
        return createMockResponse({ ok: true, status: 204 });
      }
      return createMockResponse({
        ok: true,
        status: 200,
        body: { success: true },
      });
    };

    await getTasks();
    await createTask({ title: "New Task", subject: "React" });
    await updateTask("task-002", { status: "completed" });
    const deleted = await deleteTask("task-002");

    assert.equal(calls.length, 4);
    assert.equal(calls[0].url, "http://localhost:5000/api/tasks");
    assert.equal(calls[0].config.method, undefined);

    assert.equal(calls[1].url, "http://localhost:5000/api/tasks");
    assert.equal(calls[1].config.method, "POST");
    assert.equal(
      calls[1].config.body,
      JSON.stringify({ title: "New Task", subject: "React" })
    );

    assert.equal(calls[2].url, "http://localhost:5000/api/tasks/task-002");
    assert.equal(calls[2].config.method, "PATCH");
    assert.equal(
      calls[2].config.body,
      JSON.stringify({ status: "completed" })
    );

    assert.equal(calls[3].url, "http://localhost:5000/api/tasks/task-002");
    assert.equal(calls[3].config.method, "DELETE");
    assert.equal(deleted, null);

    console.log("All Day 5 API client and taskService assertions passed!");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalLocalStorage === undefined) {
      delete globalThis.localStorage;
    } else {
      globalThis.localStorage = originalLocalStorage;
    }
  }
};

await runTests();
