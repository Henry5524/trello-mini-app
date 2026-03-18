import { Board, Task, TaskPriority, TaskStatus, User } from "../types";

export function createUser(overrides?: Partial<User>): User {
  return {
    id: "user-1",
    email: "john@example.com",
    firstName: "John",
    lastName: "Doe",
    ...overrides,
  };
}

export function createTask(overrides?: Partial<Task>): Task {
  return {
    id: "task-1",
    title: "Test Task",
    description: "A test task description",
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.TODO,
    dueDate: "2025-06-15T14:00:00.000Z",
    board: { id: "board-1", title: "Test Board" },
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z",
    ...overrides,
  };
}

export function createBoard(overrides?: Partial<Board>): Board {
  return {
    id: "board-1",
    title: "Test Board",
    tasks: [],
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z",
    ...overrides,
  };
}
