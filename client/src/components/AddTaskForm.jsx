import { useState } from "react";

export default function AddTaskForm({ onAddTask }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("medium");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedSubject = subject.trim();

    if (!trimmedTitle || !trimmedSubject) {
      setError("Please enter both a task title and a subject.");
      return;
    }

    const newTask = {
      id: `task-${Date.now()}`,
      title: trimmedTitle,
      subject: trimmedSubject,
      priority,
      status: "pending",
    };

    onAddTask(newTask);
    setTitle("");
    setSubject("");
    setPriority("medium");
    setError("");
  };

  return (
    <form className="add-task-form" onSubmit={handleSubmit}>
      <h2 className="form-heading">Add New Study Task</h2>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="task-title">Task Title</label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Build React TaskList component"
          />
        </div>

        <div className="form-field">
          <label htmlFor="task-subject">Subject</label>
          <input
            id="task-subject"
            type="text"
            list="subject-options"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g., React, JavaScript, Node.js"
          />
          <datalist id="subject-options">
            <option value="JavaScript" />
            <option value="React" />
            <option value="Node.js" />
            <option value="Databases" />
          </datalist>
        </div>

        <div className="form-field">
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="submit-btn">
            Add Task
          </button>
        </div>
      </div>
    </form>
  );
}
