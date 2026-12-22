import { useCallback, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TaskContext";
import AddTaskForm from "../components/AddTaskForm";
import EditTaskForm from "../components/EditTaskForm";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import FilterBar from "../components/FilterBar";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import StatsBar from "../components/StatsBar";
import TaskList from "../components/TaskList";

export default function Dashboard() {
  const { user } = useAuth();
  const {
    tasks,
    stats,
    loading,
    error,
    mutationError,
    clearMutationError,
    refetch,
    addTask,
    updateTask,
    setFilter,
    setPriorityFilter,
    setSortBy,
    setSearchQuery,
  } = useTasks();
  const [editingTask, setEditingTask] = useState(null);

  const completionPercentage =
    stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);

  const handleSaveEdit = useCallback(
    async (updatedTask) => {
      await updateTask(updatedTask);
      setEditingTask(null);
    },
    [updateTask]
  );

  const handleResetFilters = useCallback(() => {
    setFilter("all");
    setPriorityFilter("all");
    setSortBy("newest");
    setSearchQuery("");
  }, [setFilter, setPriorityFilter, setSortBy, setSearchQuery]);

  const renderWorkspaceContent = () => {
    if (loading) {
      return <LoadingSpinner message="Loading your study tasks..." />;
    }

    if (error) {
      return <ErrorMessage message={error} onRetry={refetch} />;
    }

    if (tasks.length === 0) {
      return (
        <EmptyState message="No study tasks yet. Create your first task to get started!" />
      );
    }

    return (
      <TaskList
        onEdit={setEditingTask}
        emptyMessage="No tasks match your current search or filter."
        emptyActionLabel="Reset filters"
        onEmptyAction={handleResetFilters}
      />
    );
  };

  return (
    <div className="dashboard-page" id="dashboard">
      <div className="dashboard-top">
        <StatsBar stats={stats} />
      </div>

      <div className="workspace-container workspace-tight">
        <aside className="sidebar">
          <AddTaskForm onAddTask={addTask} />

          <section className="panel-card progress-card" id="progress">
            <div className="progress-header">
              <div>
                <h2 className="panel-title">Progress Overview</h2>
                {user?.name && (
                  <p className="progress-owner">Signed in as {user.name}</p>
                )}
              </div>
              <span className="progress-percent">{completionPercentage}%</span>
            </div>

            <div className="progress-track" aria-hidden="true">
              <div
                className="progress-fill"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>

            <dl className="progress-stats">
              <div className="stat-item">
                <dt>Total</dt>
                <dd>{stats.total}</dd>
              </div>
              <div className="stat-item">
                <dt>Pending</dt>
                <dd>{stats.pending}</dd>
              </div>
              <div className="stat-item">
                <dt>In-Progress</dt>
                <dd>{stats.inProgress}</dd>
              </div>
              <div className="stat-item">
                <dt>Completed</dt>
                <dd>{stats.completed}</dd>
              </div>
            </dl>
          </section>
        </aside>

        <main className="main-workspace">
          {mutationError && (
            <div className="alert-error alert-dismissible" role="alert">
              <span>{mutationError}</span>
              <button
                type="button"
                className="icon-btn"
                onClick={clearMutationError}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          <FilterBar />

          {renderWorkspaceContent()}
        </main>
      </div>

      <Modal
        isOpen={Boolean(editingTask)}
        onClose={() => setEditingTask(null)}
        title="Edit Task"
      >
        {editingTask && (
          <EditTaskForm
            key={editingTask.id}
            task={editingTask}
            onSave={handleSaveEdit}
            onCancel={() => setEditingTask(null)}
          />
        )}
      </Modal>
    </div>
  );
}
