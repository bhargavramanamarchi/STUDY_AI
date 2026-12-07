import { useState } from "react";
import Header from "./components/Header";
import AddTaskForm from "./components/AddTaskForm";
import TaskList from "./components/TaskList";
import "./App.css";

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

export default function App() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const addTask = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  return (
    <div className="app-shell">
      <Header />
      <main className="app-main" id="dashboard">
        <AddTaskForm onAddTask={addTask} />
        <TaskList tasks={tasks} />
      </main>
    </div>
  );
}
