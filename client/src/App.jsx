import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import AddTaskForm from "./components/AddTaskForm";
import EditTaskForm from "./components/EditTaskForm";
import SearchBar from "./components/SearchBar";
import FilterTabs from "./components/FilterTabs";
import TaskList from "./components/TaskList";
import "./App.css";

const STORAGE_KEY = "studyai_tasks_v1";

const INITIAL_TASKS = [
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
    priority: "medium",
    status: "in-progress",
  },
  {
    id: "task-003",
    title: "Set up Express router and middleware",
    subject: "Node.js",
    priority: "low",
    status: "pending",
  },
];

function loadInitialTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to starter tasks if stored JSON is malformed
  }

  return INITIAL_TASKS;
}

export default function App() {
  const [tasks, setTasks] = useState(loadInitialTasks);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [editingTask, setEditingTask] = useState(null);
  const isFirstRenderRef = useRef(true);

  // Persist tasks to localStorage on changes (skipping initial mount overwrite)
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [tasks]);

  const counts = tasks.reduce(
    (acc, task) => {
      acc.all += 1;
      if (task.status in acc) {
        acc[task.status] += 1;
      }
      return acc;
    },
    { all: 0, pending: 0, "in-progress": 0, completed: 0 }
  );

  // Keep the browser tab title synchronized with pending tasks
  useEffect(() => {
    document.title = `StudyAI — ${counts.pending} tasks pending`;
  }, [counts.pending]);

  const addTask = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const updateTask = (updatedTask) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
    setEditingTask(null);
  };

  const toggleTaskStatus = (taskId) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) {
          return task;
        }
        const nextStatus =
          task.status === "completed" ? "pending" : "completed";
        return { ...task, status: nextStatus };
      })
    );
  };

  const deleteTask = (taskId) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
    setEditingTask((current) => (current?.id === taskId ? null : current));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      activeFilter === "all" || task.status === activeFilter;

    if (!matchesStatus) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      task.title.toLowerCase().includes(normalizedQuery) ||
      task.subject.toLowerCase().includes(normalizedQuery)
    );
  });

  const completionPercentage =
    counts.all === 0 ? 0 : Math.round((counts.completed / counts.all) * 100);

  const emptyMessage =
    tasks.length === 0
      ? "No study tasks yet. Add your first task on the left to get started."
      : "No tasks match your current search or filter.";

  return (
    <div className="app-shell">
      <Header pendingCount={counts.pending} />

      <div className="workspace-container" id="dashboard">
        <aside className="sidebar">
          <AddTaskForm onAddTask={addTask} />

          <section className="panel-card progress-card" id="progress">
            <div className="progress-header">
              <h2 className="panel-title">Progress Overview</h2>
              <span className="progress-percent">{completionPercentage}%</span>
            </div>

            <div className="progress-track" aria-hidden="true">
              <div
                className="progress-fill"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>

            <dl className="progress-stats">
              <div className="stat-item">
                <dt>Total</dt>
                <dd>{counts.all}</dd>
              </div>
              <div className="stat-item">
                <dt>Pending</dt>
                <dd>{counts.pending}</dd>
              </div>
              <div className="stat-item">
                <dt>In-Progress</dt>
                <dd>{counts["in-progress"]}</dd>
              </div>
              <div className="stat-item">
                <dt>Completed</dt>
                <dd>{counts.completed}</dd>
              </div>
            </dl>
          </section>
        </aside>

        <main className="main-workspace">
          <div className="toolbar">
            <SearchBar onSearchChange={setSearchQuery} />
            <FilterTabs
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              counts={counts}
            />
          </div>

          <TaskList
            tasks={filteredTasks}
            onToggleStatus={toggleTaskStatus}
            onEdit={setEditingTask}
            onDelete={deleteTask}
            emptyMessage={emptyMessage}
          />
        </main>
      </div>

      {editingTask && (
        <EditTaskForm
          key={editingTask.id}
          task={editingTask}
          onSave={updateTask}
          onCancel={() => setEditingTask(null)}
        />
      )}
    </div>
  );
}
