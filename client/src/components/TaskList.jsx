import { useTasks } from "../context/TaskContext";
import EmptyState from "./EmptyState";
import TaskCard from "./TaskCard";

export default function TaskList({
  onEdit,
  emptyMessage = "No study tasks match your current search or filter.",
  emptyActionLabel,
  onEmptyAction,
}) {
  const { filteredTasks, toggleTaskStatus, updateTask, deleteTask } = useTasks();

  if (filteredTasks.length === 0) {
    return (
      <EmptyState
        message={emptyMessage}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  return (
    <div className="task-list" id="tasks">
      {filteredTasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEdit}
          onToggleStatus={toggleTaskStatus}
          onUpdateTask={updateTask}
          onDelete={deleteTask}
        />
      ))}
    </div>
  );
}
