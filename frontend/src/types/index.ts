export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface Board {
  id: string;
  title: string;
  description?: string;
  tasks: Task[];
  createdAt: string;
  updatedAt: string;
}

export enum TaskPriority {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  HIGHEST = "highest",
}

export enum TaskStatus {
  TODO = "todo",
  IN_PROGRESS = "inprogress",
  COMPLETED = "completed",
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: TaskPriority;
  status: TaskStatus;
  board: Pick<Board, "id" | "title">;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}
