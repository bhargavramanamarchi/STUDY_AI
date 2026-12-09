import { Link } from "react-router-dom";
import { useTasks } from "../context/TaskContext";

const STATUS_LABELS = {
  pending: "Pending",
  "in-progress": "In-Progress",
  completed: "Completed",
};

const PRIORITY_LABELS = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export default function TaskCard({ task, onEdit }) {
  const { toggleTaskStatus, deleteTask } = useTasks();
  const { id, title, subject, priority = "medium", status = "pending" } = task;
  const isCompleted = status === "completed";

  return (
    <article className={`task-card${isCompleted ? " is-completed" : ""}`}>
      <div className="task-card-main">
        <button
          type="button"
          className={`status-checkbox${isCompleted ? " checked" : ""}`}
          onClick={() => toggleTaskStatus(id)}
          aria-label={
            isCompleted
              ? `Mark "${title}" as pending`
              : `Mark "${title}" as completed`
          }
          aria-pressed={isCompleted}
        >
          {isCompleted ? "✓" : ""}
        </button>

        <div className="task-card-body">
          <div className="task-card-top">
            <h3 className="task-title">
              <Link to={`/tasks/${id}`} className="task-title-link">
                {title}
              </Link>
            </h3>
            <span className={`priority-badge priority-${priority}`}>
              <span className="priority-dot" aria-hidden="true" />
              {PRIORITY_LABELS[priority] || priority}
            </span>
          </div>

          <div className="task-card-footer">
            <div className="task-tags">
              <span className="subject-tag">{subject}</span>
              <span className={`status-pill status-${status}`}>
                {STATUS_LABELS[status] || status}
              </span>
            </div>

            <div className="task-actions">
              <Link to={`/tasks/${id}`} className="action-btn action-link-btn">
                Details
              </Link>
              <button
                type="button"
                className="action-btn"
                onClick={() => onEdit(task)}
              >
                Edit
              </button>
              <button
                type="button"
                className="action-btn action-btn-danger"
                onClick={() => deleteTask(id)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
