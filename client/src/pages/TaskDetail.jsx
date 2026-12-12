import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTasks } from "../context/TaskContext";
import { useFetch } from "../hooks/useFetch";
import { taskService } from "../services/taskService";
import EditTaskForm from "../components/EditTaskForm";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";

const STATUS_OPTIONS = [
  { id: "pending", label: "Pending" },
  { id: "in-progress", label: "In-Progress" },
  { id: "completed", label: "Completed" },
];

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateTask, deleteTask } = useTasks();
  const {
    data: task,
    setData: setTask,
    loading,
    error,
    refetch,
  } = useFetch(() => taskService.getById(id), [id]);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [actionError, setActionError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleStatusChange = async (nextStatus) => {
    if (!task) {
      return;
    }

    setActionError("");
    try {
      const updated = await updateTask({ ...task, status: nextStatus });
      setTask(updated);
    } catch (err) {
      setActionError(err?.message || "Failed to update status.");
    }
  };

  const handleDelete = async () => {
    if (!task) {
      return;
    }

    setActionError("");
    setIsDeleting(true);
    try {
      await deleteTask(task.id);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setActionError(err?.message || "Failed to delete task.");
      setIsDeleting(false);
    }
  };

  const handleSaveEdit = async (updatedTask) => {
    const saved = await updateTask(updatedTask);
    setTask(saved);
    setIsEditOpen(false);
  };

  return (
    <main className="detail-container">
      <div className="detail-topbar">
        <Link to="/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>
      </div>

      {loading && <LoadingSpinner message="Loading task details..." />}

      {!loading && error && (
        <ErrorMessage message={error} onRetry={refetch} />
      )}

      {!loading && !error && !task && (
        <section className="panel-card detail-not-found">
          <h1>Task not found</h1>
          <p>
            No task exists with ID <code>{id}</code>.
          </p>
          <Link to="/dashboard" className="btn-primary inline-link-btn">
            Back to Dashboard
          </Link>
        </section>
      )}

      {!loading && !error && task && (
        <>
          {actionError && (
            <div className="alert-error" role="alert">
              {actionError}
            </div>
          )}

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
                disabled={isDeleting}
              >
                Edit Task
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete Task"}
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
        </>
      )}
    </main>
  );
}
