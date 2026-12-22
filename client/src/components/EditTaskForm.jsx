import { useState } from "react";
import {
  QUICK_SUBJECTS,
  TITLE_MAX_LENGTH,
  validateTaskFields,
} from "../utils/taskValidation";

function toDateInputValue(rawDate) {
  if (!rawDate) {
    return "";
  }
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return parsed.toISOString().slice(0, 10);
}

export default function EditTaskForm({
  task,
  onSave,
  onCancel,
  submitLabel = "Save Changes",
}) {
  const [title, setTitle] = useState(task.title || "");
  const [subject, setSubject] = useState(task.subject || "");
  const [description, setDescription] = useState(task.description || "");
  const [dueDate, setDueDate] = useState(() => toDateInputValue(task.dueDate));
  const [priority, setPriority] = useState(task.priority || "medium");
  const [status, setStatus] = useState(task.status || "pending");
  const [errors, setErrors] = useState({ title: "", subject: "" });
  const [submitError, setSubmitError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleTitleChange = (value) => {
    setTitle(value);
    if (errors.title) {
      const next = validateTaskFields({ title: value, subject });
      setErrors((prev) => ({ ...prev, title: next.errors.title }));
    }
  };

  const handleSubjectChange = (value) => {
    setSubject(value);
    if (errors.subject) {
      const next = validateTaskFields({ title, subject: value });
      setErrors((prev) => ({ ...prev, subject: next.errors.subject }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    const validation = validateTaskFields({ title, subject });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        ...task,
        title: title.trim(),
        subject: subject.trim(),
        description: description.trim(),
        dueDate: dueDate || null,
        priority,
        status,
      });
    } catch (error) {
      setSubmitError(error?.message || "Failed to update task.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      {submitError && (
        <div className="alert-error" role="alert">
          {submitError}
        </div>
      )}

      <div className="form-field">
        <div className="field-label-row">
          <label htmlFor="edit-task-title">Title</label>
          <span
            className={`char-counter${
              title.length > TITLE_MAX_LENGTH ? " over-limit" : ""
            }`}
          >
            {title.length} / {TITLE_MAX_LENGTH}
          </span>
        </div>
        <input
          id="edit-task-title"
          type="text"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          aria-invalid={Boolean(errors.title)}
          disabled={isSaving}
        />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="edit-task-subject">Subject</label>
        <input
          id="edit-task-subject"
          type="text"
          value={subject}
          onChange={(e) => handleSubjectChange(e.target.value)}
          aria-invalid={Boolean(errors.subject)}
          disabled={isSaving}
        />
        <div className="subject-chips">
          {QUICK_SUBJECTS.map((item) => (
            <button
              key={item}
              type="button"
              className={`subject-chip${subject === item ? " selected" : ""}`}
              onClick={() => handleSubjectChange(item)}
              disabled={isSaving}
            >
              {item}
            </button>
          ))}
        </div>
        {errors.subject && <p className="field-error">{errors.subject}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="edit-task-description">Description</label>
        <textarea
          id="edit-task-description"
          rows={3}
          maxLength={1000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add study notes or checklist details..."
          disabled={isSaving}
        />
      </div>

      <div className="form-row-three">
        <div className="form-field">
          <label htmlFor="edit-task-priority">Priority</label>
          <select
            id="edit-task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={isSaving}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="edit-task-status">Status</label>
          <select
            id="edit-task-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            disabled={isSaving}
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In-Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="edit-task-due-date">Due Date</label>
          <input
            id="edit-task-due-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            disabled={isSaving}
          />
        </div>
      </div>

      <div className="modal-actions">
        {onCancel && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancel
          </button>
        )}
        <button type="submit" className="btn-primary" disabled={isSaving}>
          {isSaving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
