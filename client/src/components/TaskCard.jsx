import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { TITLE_MAX_LENGTH } from "../utils/taskValidation";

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

function TaskCard({
  task,
  onEdit,
  onToggleStatus,
  onUpdateTask,
  onDelete,
}) {
  const { id, title, subject, priority = "medium", status = "pending" } = task;
  const isCompleted = status === "completed";

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(title);
  const [titleError, setTitleError] = useState("");
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const startTitleEdit = () => {
    setDraftTitle(title);
    setTitleError("");
    setIsEditingTitle(true);
  };

  const cancelTitleEdit = () => {
    setDraftTitle(title);
    setTitleError("");
    setIsEditingTitle(false);
  };

  const saveTitleEdit = async () => {
    const trimmed = draftTitle.trim();
    if (!trimmed) {
      setTitleError("Title cannot be empty.");
      return;
    }
    if (trimmed.length > TITLE_MAX_LENGTH) {
      setTitleError(`Title must be ${TITLE_MAX_LENGTH} characters or fewer.`);
      return;
    }

    if (trimmed === title) {
      setIsEditingTitle(false);
      return;
    }

    setIsEditingTitle(false);
    setTitleError("");
    if (onUpdateTask) {
      try {
        await onUpdateTask({ ...task, title: trimmed });
      } catch {
        // TaskContext handles reverting optimistic state and reporting error
      }
    }
  };

  const handleStatusSelect = async (nextStatus) => {
    setIsEditingStatus(false);
    if (nextStatus === status || !onUpdateTask) {
      return;
    }

    try {
      await onUpdateTask({ ...task, status: nextStatus });
    } catch {
      // TaskContext handles reverting optimistic state and reporting error
    }
  };

  const handleConfirmDelete = async () => {
    setIsConfirmingDelete(false);
    try {
      await onDelete(id);
    } catch {
      // TaskContext handles reverting optimistic state and reporting error
    }
  };

  return (
    <article className={`task-card${isCompleted ? " is-completed" : ""}`}>
      <div className="task-card-main">
        <button
          type="button"
          className={`status-checkbox${isCompleted ? " checked" : ""}`}
          onClick={() => onToggleStatus(id)}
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
            {isEditingTitle ? (
              <div className="inline-title-editor">
                <input
                  type="text"
                  className="inline-title-input"
                  value={draftTitle}
                  onChange={(e) => {
                    setDraftTitle(e.target.value);
                    if (titleError) setTitleError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      saveTitleEdit();
                    } else if (e.key === "Escape") {
                      cancelTitleEdit();
                    }
                  }}
                  aria-label="Edit task title inline"
                  aria-invalid={Boolean(titleError)}
                  autoFocus
                />
                <div className="inline-editor-actions">
                  <button
                    type="button"
                    className="action-btn action-btn-save"
                    onClick={saveTitleEdit}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="action-btn"
                    onClick={cancelTitleEdit}
                  >
                    Cancel
                  </button>
                </div>
                {titleError && <p className="field-error">{titleError}</p>}
              </div>
            ) : (
              <h3 className="task-title">
                <button
                  type="button"
                  className="inline-title-trigger"
                  onClick={startTitleEdit}
                  title="Click to edit title inline"
                >
                  {title}
                </button>
              </h3>
            )}

            <span className={`priority-badge priority-${priority}`}>
              <span className="priority-dot" aria-hidden="true" />
              {PRIORITY_LABELS[priority] || priority}
            </span>
          </div>

          <div className="task-card-footer">
            <div className="task-tags">
              <span className="subject-tag">{subject}</span>

              {isEditingStatus ? (
                <select
                  className="inline-status-select"
                  value={status}
                  onChange={(e) => handleStatusSelect(e.target.value)}
                  onBlur={() => setIsEditingStatus(false)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setIsEditingStatus(false);
                  }}
                  aria-label="Change task status inline"
                  autoFocus
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In-Progress</option>
                  <option value="completed">Completed</option>
                </select>
              ) : (
                <button
                  type="button"
                  className={`status-pill status-pill-btn status-${status}`}
                  onClick={() => setIsEditingStatus(true)}
                  title="Click to change status"
                >
                  {STATUS_LABELS[status] || status}
                </button>
              )}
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

              {isConfirmingDelete ? (
                <span className="delete-confirm-group">
                  <button
                    type="button"
                    className="action-btn action-btn-confirm-danger"
                    onClick={handleConfirmDelete}
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    className="action-btn"
                    onClick={() => setIsConfirmingDelete(false)}
                  >
                    Cancel
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  className="action-btn action-btn-danger"
                  onClick={() => setIsConfirmingDelete(true)}
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default memo(TaskCard);
