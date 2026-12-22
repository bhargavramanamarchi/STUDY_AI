import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTasks } from "../context/TaskContext";
import { useFetch } from "../hooks/useFetch";
import { taskService } from "../services/taskService";
import EditTaskForm from "../components/EditTaskForm";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";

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

  const [actionError, setActionError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleStatusChange = async (nextStatus) => {
    if (!task) {
      return;
    }

    setActionError("");
    setSaveSuccess(false);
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
      setIsConfirmingDelete(false);
    }
  };

  const handleSaveEdit = async (updatedTask) => {
    setActionError("");
    setSaveSuccess(false);
    const saved = await updateTask(updatedTask);
    setTask(saved);
    setSaveSuccess(true);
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

          {saveSuccess && (
            <div className="alert-success" role="status">
              Task changes saved.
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
              {task.dueDate && (
                <span className="detail-due-tag">
                  Due: {new Date(task.dueDate).toISOString().slice(0, 10)}
                </span>
              )}
            </div>

            {task.description && (
              <p className="detail-description">{task.description}</p>
            )}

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

            <div className="detail-section detail-edit-section">
              <h2 className="detail-section-label">Edit Task Details</h2>
              <EditTaskForm
                key={`${task.id}-${task.updatedAt || task.status}-${task.title}`}
                task={task}
                onSave={handleSaveEdit}
                submitLabel="Update Task"
              />
            </div>

            <div className="detail-footer-actions">
              {isConfirmingDelete ? (
                <div className="delete-confirm-banner">
                  <span>Delete this task permanently?</span>
                  <div className="delete-confirm-group">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setIsConfirmingDelete(false)}
                      disabled={isDeleting}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={handleDelete}
                      disabled={isDeleting}
                    >
                      {isDeleting ? "Deleting..." : "Confirm Delete"}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => setIsConfirmingDelete(true)}
                  disabled={isDeleting}
                >
                  Delete Task
                </button>
              )}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
