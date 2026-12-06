// Shape a single task with derived API fields and safe defaults
const formatTaskResponse = (task) => {
  if (!task || typeof task !== "object") {
    return null;
  }

  const {
    id = null,
    title = "Untitled Task",
    subject = "General",
    status = "pending",
    priority = "medium",
    dueDate = null,
    ...rest
  } = task;

  const isCompleted = status === "completed";
  const dueTimestamp = dueDate ? new Date(dueDate).getTime() : NaN;
  const isOverdue = Boolean(
    !isCompleted && !Number.isNaN(dueTimestamp) && dueTimestamp < Date.now()
  );

  return {
    ...rest,
    id,
    title,
    subject,
    status,
    priority,
    priorityBadge: priority?.toUpperCase?.() ?? "MEDIUM",
    dueDate,
    isOverdue,
  };
};

// Format a list of tasks into a standardized API payload
const formatTaskListResponse = (tasks = [], meta = {}) => {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const data = safeTasks.map(formatTaskResponse).filter(Boolean);

  return {
    success: true,
    count: data.length,
    data,
    meta: { ...(meta ?? {}) },
  };
};

// Group formatted tasks by their subject name using an immutable reducer
const groupTasksBySubject = (tasks = []) => {
  const safeTasks = Array.isArray(tasks) ? tasks : [];

  return safeTasks
    .map(formatTaskResponse)
    .filter(Boolean)
    .reduce((grouped, task) => {
      const subjectKey = task?.subject ?? "General";
      const currentGroup = grouped[subjectKey] ?? [];

      return {
        ...grouped,
        [subjectKey]: [...currentGroup, task],
      };
    }, {});
};

// Combine student profile details with derived task summary metrics
const formatStudentProfile = (student = {}, tasks = []) => {
  const {
    id = null,
    name = "Unknown Student",
    email = null,
    enrolledSubjects = [],
    createdAt = null,
  } = student ?? {};

  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const formattedTasks = safeTasks.map(formatTaskResponse).filter(Boolean);

  const summary = formattedTasks.reduce(
    (acc, task) => ({
      totalTasks: acc.totalTasks + 1,
      pending: acc.pending + (task?.status === "pending" ? 1 : 0),
      inProgress: acc.inProgress + (task?.status === "in-progress" ? 1 : 0),
      completed: acc.completed + (task?.status === "completed" ? 1 : 0),
      overdue: acc.overdue + (task?.isOverdue ? 1 : 0),
    }),
    {
      totalTasks: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
      overdue: 0,
    }
  );

  const completionRate =
    summary.totalTasks === 0
      ? 0
      : Number(((summary.completed / summary.totalTasks) * 100).toFixed(2));

  return {
    id,
    name,
    email,
    enrolledSubjects: [...(enrolledSubjects ?? [])],
    createdAt,
    stats: {
      ...summary,
      completionRate,
    },
  };
};

module.exports = {
  formatTaskResponse,
  formatTaskListResponse,
  groupTasksBySubject,
  formatStudentProfile,
};
