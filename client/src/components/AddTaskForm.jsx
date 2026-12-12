import { useState } from "react";
import {
  QUICK_SUBJECTS,
  TITLE_MAX_LENGTH,
  validateTaskFields,
} from "../utils/taskValidation";

export default function AddTaskForm({ onAddTask }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("medium");
  const [errors, setErrors] = useState({ title: "", subject: "" });
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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

    setIsSubmitting(true);
    try {
      await onAddTask({
        id: `task-${Date.now()}`,
        title: title.trim(),
        subject: subject.trim(),
        priority,
        status: "pending",
      });

      setTitle("");
      setSubject("");
      setPriority("medium");
      setErrors({ title: "", subject: "" });
    } catch (error) {
      setSubmitError(error?.message || "Failed to add task.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="panel-card" aria-labelledby="add-task-heading">
      <h2 id="add-task-heading" className="panel-title">
        Add New Task
      </h2>

      {submitError && (
        <div className="alert-error" role="alert">
          {submitError}
        </div>
      )}

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <div className="field-label-row">
            <label htmlFor="add-task-title">Title</label>
            <span
              className={`char-counter${
                title.length > TITLE_MAX_LENGTH ? " over-limit" : ""
              }`}
            >
              {title.length} / {TITLE_MAX_LENGTH}
            </span>
          </div>
          <input
            id="add-task-title"
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="e.g., Implement debounced search hook"
            aria-invalid={Boolean(errors.title)}
            disabled={isSubmitting}
          />
          {errors.title && <p className="field-error">{errors.title}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="add-task-subject">Subject</label>
          <input
            id="add-task-subject"
            type="text"
            value={subject}
            onChange={(e) => handleSubjectChange(e.target.value)}
            placeholder="e.g., React, JavaScript, Node.js"
            aria-invalid={Boolean(errors.subject)}
            disabled={isSubmitting}
          />
          <div className="subject-chips">
            {QUICK_SUBJECTS.map((item) => (
              <button
                key={item}
                type="button"
                className={`subject-chip${subject === item ? " selected" : ""}`}
                onClick={() => handleSubjectChange(item)}
                disabled={isSubmitting}
              >
                {item}
              </button>
            ))}
          </div>
          {errors.subject && <p className="field-error">{errors.subject}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="add-task-priority">Priority</label>
          <select
            id="add-task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={isSubmitting}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <button
          type="submit"
          className="btn-primary btn-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Adding..." : "Add Task"}
        </button>
      </form>
    </section>
  );
}
