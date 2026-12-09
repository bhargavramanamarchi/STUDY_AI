import TaskCard from "./TaskCard";

export default function TaskList({
  tasks,
  onToggleStatus,
  onEdit,
  onDelete,
  emptyMessage = "No study tasks yet. Add your first task on the left to get started.",
}) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="task-list" id="tasks">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
