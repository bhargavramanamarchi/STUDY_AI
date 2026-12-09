import { useTasks } from "../context/TaskContext";
import TaskCard from "./TaskCard";

export default function TaskList({
  onEdit,
  emptyMessage = "No study tasks yet. Add your first task on the left to get started.",
}) {
  const { filteredTasks } = useTasks();

  if (filteredTasks.length === 0) {
    return (
      <div className="empty-state">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="task-list" id="tasks">
      {filteredTasks.map((task) => (
        <TaskCard key={task.id} task={task} onEdit={onEdit} />
      ))}
    </div>
  );
}
