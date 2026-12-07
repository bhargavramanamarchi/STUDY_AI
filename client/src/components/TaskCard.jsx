export default function TaskCard({ task }) {
  const { title, subject, priority = "medium", status = "pending" } = task;

  return (
    <article className="task-card">
      <div className="task-card-header">
        <h3 className="task-title">{title}</h3>
        <span className={`priority-badge priority-${priority}`}>
          {priority}
        </span>
      </div>

      <div className="task-card-meta">
        <span className="task-subject">{subject}</span>
        <span className={`status-pill status-${status}`}>{status}</span>
      </div>
    </article>
  );
}
