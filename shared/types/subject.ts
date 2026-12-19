export interface Subject {
  _id: string;
  name: string;
  description: string;
  color: string;
  user: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubjectSummary {
  _id: string;
  name: string;
  color: string;
  description?: string;
}

export interface CreateSubjectPayload {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateSubjectPayload {
  name?: string;
  description?: string;
  color?: string;
}
