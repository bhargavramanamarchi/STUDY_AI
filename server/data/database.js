const PRIORITY_WEIGHTS = {
  high: 1,
  medium: 2,
  low: 3,
};

const VALID_PRIORITIES = ["high", "medium", "low"];
const VALID_STATUSES = ["pending", "in-progress", "completed"];

// Clone a task object so callers cannot mutate internal database state
const cloneTask = (task) => ({ ...task });

// Clone a student object and its enrolledSubjects array
const cloneStudent = (student) =>
  student
    ? {
        ...student,
        enrolledSubjects: [...(student?.enrolledSubjects ?? [])],
      }
    : null;

// Build an in-memory database instance with closure-encapsulated state
const createDatabase = (initialData = {}) => {
  const student = cloneStudent(initialData?.student ?? null);

  let tasks = Array.isArray(initialData?.tasks)
    ? initialData.tasks.map(cloneTask)
    : [];

  let nextIdNumber = tasks.reduce((maxId, task) => {
    const match =
      typeof task?.id === "string" ? task.id.match(/^task-(\d+)$/) : null;
    const parsed = match ? Number(match[1]) : 0;
    return parsed > maxId ? parsed : maxId;
  }, 0);

  const addTask = ({
    title,
    subject,
    priority = "medium",
    status = "pending",
    dueDate = null,
  } = {}) => {
    if (typeof title !== "string" || title.trim() === "") {
      throw new TypeError("Task title must be a non-empty string");
    }

    if (typeof subject !== "string" || subject.trim() === "") {
      throw new TypeError("Task subject must be a non-empty string");
    }

    if (!VALID_PRIORITIES.includes(priority)) {
      throw new Error(
        `Invalid priority "${priority}". Must be one of: ${VALID_PRIORITIES.join(", ")}`
      );
    }

    if (!VALID_STATUSES.includes(status)) {
      throw new Error(
        `Invalid status "${status}". Must be one of: ${VALID_STATUSES.join(", ")}`
      );
    }

    nextIdNumber += 1;
    const newTask = {
      id: `task-${String(nextIdNumber).padStart(3, "0")}`,
      title: title.trim(),
      subject: subject.trim(),
      priority,
      status,
      dueDate,
    };

    tasks = [...tasks, newTask];
    return cloneTask(newTask);
  };

  const getTask = (id) => {
    const foundTask = tasks.find((task) => task?.id === id);
    return foundTask ? cloneTask(foundTask) : null;
  };

  const updateTask = (id, updates) => {
    if (typeof updates !== "object" || updates === null || Array.isArray(updates)) {
      throw new TypeError("Updates must be a non-null object");
    }

    const existingTask = tasks.find((task) => task?.id === id);
    if (!existingTask) {
      return null;
    }

    const { id: _ignoredId, ...safeUpdates } = updates;
    const updatedTask = {
      ...existingTask,
      ...safeUpdates,
      id: existingTask.id,
    };

    tasks = tasks.map((task) => (task?.id === id ? updatedTask : task));
    return cloneTask(updatedTask);
  };

  const deleteTask = (id) => {
    const previousCount = tasks.length;
    tasks = tasks.filter((task) => task?.id !== id);
    return tasks.length < previousCount;
  };

  const getAllTasks = ({
    status,
    subject,
    priority,
    sortBy,
    limit,
  } = {}) => {
    const filtered = tasks.filter((task) => {
      if (status !== undefined && task?.status !== status) {
        return false;
      }
      if (subject !== undefined && task?.subject !== subject) {
        return false;
      }
      if (priority !== undefined && task?.priority !== priority) {
        return false;
      }
      return true;
    });

    const sorted = sortBy
      ? [...filtered].sort((a, b) => {
          if (sortBy === "priority") {
            return (
              (PRIORITY_WEIGHTS[a?.priority] ?? 99) -
              (PRIORITY_WEIGHTS[b?.priority] ?? 99)
            );
          }

          if (sortBy === "dueDate") {
            const timeA = a?.dueDate ? new Date(a.dueDate).getTime() : Infinity;
            const timeB = b?.dueDate ? new Date(b.dueDate).getTime() : Infinity;
            return timeA - timeB;
          }

          if (sortBy === "title") {
            return (a?.title ?? "").localeCompare(b?.title ?? "");
          }

          return 0;
        })
      : filtered;

    const limited =
      typeof limit === "number" && limit >= 0 ? sorted.slice(0, limit) : sorted;

    return limited.map(cloneTask);
  };

  const getStats = () => {
    const { totalTasks, tasksPerStatus, tasksPerPriority, subjectCounts } =
      tasks.reduce(
        (acc, task) => {
          const statusKey = task?.status;
          const priorityKey = task?.priority;
          const subjectKey = task?.subject;

          return {
            totalTasks: acc.totalTasks + 1,
            tasksPerStatus:
              statusKey && statusKey in acc.tasksPerStatus
                ? {
                    ...acc.tasksPerStatus,
                    [statusKey]: acc.tasksPerStatus[statusKey] + 1,
                  }
                : acc.tasksPerStatus,
            tasksPerPriority:
              priorityKey && priorityKey in acc.tasksPerPriority
                ? {
                    ...acc.tasksPerPriority,
                    [priorityKey]: acc.tasksPerPriority[priorityKey] + 1,
                  }
                : acc.tasksPerPriority,
            subjectCounts: subjectKey
              ? {
                  ...acc.subjectCounts,
                  [subjectKey]: (acc.subjectCounts[subjectKey] ?? 0) + 1,
                }
              : acc.subjectCounts,
          };
        },
        {
          totalTasks: 0,
          tasksPerStatus: { pending: 0, "in-progress": 0, completed: 0 },
          tasksPerPriority: { high: 0, medium: 0, low: 0 },
          subjectCounts: {},
        }
      );

    const averageCompletionRate =
      totalTasks === 0
        ? 0
        : Number(((tasksPerStatus.completed / totalTasks) * 100).toFixed(2));

    const mostActiveSubject = Object.entries(subjectCounts).reduce(
      (leader, [subjectName, count]) =>
        count > leader.count ? { subject: subjectName, count } : leader,
      { subject: null, count: 0 }
    ).subject;

    return {
      totalTasks,
      tasksPerStatus,
      tasksPerPriority,
      averageCompletionRate,
      mostActiveSubject,
    };
  };

  const getStudent = () => cloneStudent(student);

  return {
    addTask,
    getTask,
    updateTask,
    deleteTask,
    getAllTasks,
    getStats,
    getStudent,
  };
};

module.exports = {
  createDatabase,
};
