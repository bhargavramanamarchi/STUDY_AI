export const TITLE_MAX_LENGTH = 100;
export const SUBJECT_MAX_LENGTH = 40;
export const QUICK_SUBJECTS = ["JavaScript", "React", "Node.js", "Databases"];

export function validateTaskFields({ title, subject }) {
  const errors = { title: "", subject: "" };
  const trimmedTitle = title.trim();
  const trimmedSubject = subject.trim();

  if (!trimmedTitle) {
    errors.title = "Task title is required.";
  } else if (trimmedTitle.length > TITLE_MAX_LENGTH) {
    errors.title = `Task title must be ${TITLE_MAX_LENGTH} characters or fewer.`;
  }

  if (!trimmedSubject) {
    errors.subject = "Subject is required.";
  } else if (trimmedSubject.length > SUBJECT_MAX_LENGTH) {
    errors.subject = `Subject must be ${SUBJECT_MAX_LENGTH} characters or fewer.`;
  }

  return {
    isValid: !errors.title && !errors.subject,
    errors,
  };
}
