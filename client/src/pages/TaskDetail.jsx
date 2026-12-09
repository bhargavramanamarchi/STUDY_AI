import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTasks } from "../context/TaskContext";
import EditTaskForm from "../components/EditTaskForm";
import Modal from "../components/Modal";

const STATUS_OPTIONS = [
  { id: "pending", label: "Pending" },
  { id: "in-progress", label: "In-Progress" },
  { id: "completed", label: "Completed" },
];

export default function TaskDetail() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { tasks, updateTask, deleteTask } = useTasks();
  const [isEditOpen, setIsEditOpen] = useState(false);

  const task = tasks.find((item) => item.id === taskId);

  if (!task) {
    return (
      <main className="detail-container">
        <section className="panel-card detail-not-found">
          <h1>Task not found</h1>
          <p>
            No task exists with ID <code>{taskId}</code>. It may have been
            deleted.
          </p>
          <Link to="/dashboard" className="btn-primary inline-link-btn">
            Back to Dashboard
          </Link>
        </section>
      </main>
    );
  }

  const handleStatusChange = (nextStatus) => {
    updateTask({ ...task, status: nextStatus });
  };

  const handleDelete = () => {
    deleteTask(task.id);
    navigate("/dashboard", { replace: true });
  };

  const handleSaveEdit = (updatedTask) => {
    updateTask(updatedTask);
    setIsEditOpen(false);
  };

  return (
    <main className="detail-container">
      <div className="detail-topbar">
        <Link to="/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>
      </div>

      <section className="panel-card detail-card">
        <div className="detail-header">
          <div>
            <span className="detail-id">{task.id}</span>
            <h1 className="detail-title">{task.title}</h1>
          </div>
          <span className={`priority-badge priority-${task.priority}`}>
            <span className="priority-dot" aria-hidden="true" />
            {task.priority}
          </span>
        </div>

        <div className="detail-meta">
          <span className="subject-tag">{task.subject}</span>
          <span className={`status-pill status-${task.status}`}>
            {task.status}
          </span>
        </div>

        <div className="detail-section">
          <h2 className="detail-section-label">Quick Status Update</h2>
          <div className="detail-status-actions">
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`filter-tab${
                  task.status === option.id ? " active" : ""
                }`}
                onClick={() => handleStatusChange(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="detail-footer-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setIsEditOpen(true)}
          >
            Edit Task
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={handleDelete}
          >
            Delete Task
          </button>
        </div>
      </section>

      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Task"
      >
        <EditTaskForm
          key={task.id}
          task={task}
          onSave={handleSaveEdit}
          onCancel={() => setIsEditOpen(false)}
        />
      </Modal>
    </main>
  );
}
