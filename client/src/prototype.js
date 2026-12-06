import { taskService } from "./services/taskService.js";

const MOCK_TASKS = [
  {
    id: "task-001",
    title: "Review closures and async/await patterns",
    subject: "JavaScript",
    priority: "high",
    status: "completed",
  },
  {
    id: "task-002",
    title: "Build reusable modal component with hooks",
    subject: "React",
    priority: "high",
    status: "in-progress",
  },
  {
    id: "task-003",
    title: "Set up Express router and middleware",
    subject: "Node.js",
    priority: "medium",
    status: "pending",
  },
  {
    id: "task-004",
    title: "Practice array reduce and map exercises",
    subject: "JavaScript",
    priority: "low",
    status: "completed",
  },
  {
    id: "task-005",
    title: "Read React context and state management docs",
    subject: "React",
    priority: "medium",
    status: "pending",
  },
];

let tasks = [];
let searchQuery = "";
let useMockFallback = false;
let localCounter = 6;

const taskForm = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const subjectSelect = document.getElementById("task-subject");
const prioritySelect = document.getElementById("task-priority");
const searchInput = document.getElementById("search-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const loadingState = document.getElementById("loading-state");
const errorState = document.getElementById("error-state");
const errorMessage = document.getElementById("error-message");
const dismissErrorBtn = document.getElementById("dismiss-error");
const retryApiBtn = document.getElementById("retry-api");
const statsText = document.getElementById("task-stats");

const setLoading = (isLoading, message = "Loading tasks...") => {
  loadingState.textContent = message;
  loadingState.hidden = !isLoading;
};

const showError = (message) => {
  errorMessage.textContent = message;
  errorState.hidden = false;
};

const clearError = () => {
  errorMessage.textContent = "";
  errorState.hidden = true;
};

const updateStats = () => {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.status === "completed").length;
  statsText.textContent = `${total} total | ${completed} completed`;
};

const createTaskElement = (task) => {
  const li = document.createElement("li");
  li.className = "task-item";
  li.dataset.id = String(task.id);

  if (task.status === "completed") {
    li.classList.add("completed");
  }

  const content = document.createElement("div");
  content.className = "task-content";

  const titleEl = document.createElement("span");
  titleEl.className = "task-title";
  titleEl.textContent = task.title;

  const metaEl = document.createElement("div");
  metaEl.className = "task-meta";

  const subjectBadge = document.createElement("span");
  subjectBadge.className = "badge badge-subject";
  subjectBadge.textContent = task.subject;

  const priorityBadge = document.createElement("span");
  priorityBadge.className = `badge badge-priority priority-${task.priority}`;
  priorityBadge.textContent = task.priority.toUpperCase();

  const statusBadge = document.createElement("span");
  statusBadge.className = "badge badge-status";
  statusBadge.textContent = task.status;

  metaEl.append(subjectBadge, priorityBadge, statusBadge);
  content.append(titleEl, metaEl);

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "btn btn-toggle";
  toggleBtn.dataset.action = "toggle";
  toggleBtn.textContent = task.status === "completed" ? "Undo" : "Complete";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn btn-delete";
  deleteBtn.dataset.action = "delete";
  deleteBtn.textContent = "Delete";

  actions.append(toggleBtn, deleteBtn);
  li.append(content, actions);

  return li;
};

const getFilteredTasks = () => {
  const query = searchQuery.trim().toLowerCase();
  if (!query) {
    return tasks;
  }

  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(query) ||
      task.subject.toLowerCase().includes(query)
  );
};

const renderTasks = () => {
  const visibleTasks = getFilteredTasks();
  taskList.replaceChildren(...visibleTasks.map(createTaskElement));
  emptyState.hidden = visibleTasks.length > 0;
  updateStats();
};

const loadTasks = async () => {
  clearError();
  setLoading(true, "Loading StudyAI tasks...");

  try {
    const response = await taskService.getTasks();
    const apiTasks = Array.isArray(response) ? response : response?.data;

    if (!Array.isArray(apiTasks)) {
      throw new Error("Unexpected response format from API");
    }

    tasks = apiTasks.map((task) => ({ ...task }));
    useMockFallback = false;
  } catch (error) {
    tasks = MOCK_TASKS.map((task) => ({ ...task }));
    useMockFallback = true;
    showError(
      `API unavailable (${error.message}). Showing offline StudyAI mock data.`
    );
  } finally {
    setLoading(false);
    renderTasks();
  }
};

// Handle new task submission cleanly without innerHTML
taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const subject = subjectSelect.value;
  const priority = prioritySelect.value;

  if (!title) {
    showError("Please enter a task title before submitting.");
    return;
  }

  clearError();
  setLoading(true, "Creating task...");

  const newTaskPayload = {
    title,
    subject,
    priority,
    status: "pending",
  };

  try {
    let createdTask;

    if (useMockFallback) {
      createdTask = {
        id: `task-${String(localCounter).padStart(3, "0")}`,
        ...newTaskPayload,
      };
      localCounter += 1;
    } else {
      const response = await taskService.createTask(newTaskPayload);
      createdTask = response?.data ?? response;
    }

    tasks = [createdTask, ...tasks];
    taskForm.reset();
    renderTasks();
  } catch (error) {
    showError(`Failed to create task: ${error.message}`);
  } finally {
    setLoading(false);
  }
});

// Real-time search filter by title or subject
searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderTasks();
});

// Single event delegation listener for all task item actions
taskList.addEventListener("click", async (e) => {
  const actionButton = e.target.closest("[data-action]");
  if (!actionButton) {
    return;
  }

  const taskItem = actionButton.closest(".task-item");
  if (!taskItem) {
    return;
  }

  const taskId = taskItem.dataset.id;
  const action = actionButton.dataset.action;

  if (action === "toggle") {
    const targetTask = tasks.find((task) => String(task.id) === taskId);
    if (!targetTask) {
      return;
    }

    const nextStatus =
      targetTask.status === "completed" ? "pending" : "completed";

    clearError();
    setLoading(true, "Updating task...");

    try {
      if (!useMockFallback) {
        await taskService.updateTask(taskId, { status: nextStatus });
      }

      tasks = tasks.map((task) =>
        String(task.id) === taskId ? { ...task, status: nextStatus } : task
      );

      taskItem.classList.toggle("completed");
      actionButton.textContent =
        nextStatus === "completed" ? "Undo" : "Complete";

      const statusBadge = taskItem.querySelector(".badge-status");
      if (statusBadge) {
        statusBadge.textContent = nextStatus;
      }

      updateStats();
    } catch (error) {
      showError(`Failed to update task: ${error.message}`);
    } finally {
      setLoading(false);
    }
  } else if (action === "delete") {
    clearError();
    setLoading(true, "Deleting task...");

    try {
      if (!useMockFallback) {
        await taskService.deleteTask(taskId);
      }

      tasks = tasks.filter((task) => String(task.id) !== taskId);
      taskItem.remove();
      emptyState.hidden = taskList.children.length > 0;
      updateStats();
    } catch (error) {
      showError(`Failed to delete task: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }
});

dismissErrorBtn.addEventListener("click", clearError);
retryApiBtn.addEventListener("click", loadTasks);

loadTasks();
