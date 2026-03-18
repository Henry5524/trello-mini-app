import { TaskPriority, TaskStatus } from "../types";

export const priorityColors: Record<TaskPriority, string> = {
  [TaskPriority.LOW]: "bg-green-100 text-green-800",
  [TaskPriority.MEDIUM]: "bg-yellow-100 text-yellow-800",
  [TaskPriority.HIGH]: "bg-orange-100 text-orange-800",
  [TaskPriority.HIGHEST]: "bg-red-100 text-red-800",
};

export const priorityOrder: Record<TaskPriority, number> = {
  [TaskPriority.LOW]: 1,
  [TaskPriority.MEDIUM]: 2,
  [TaskPriority.HIGH]: 3,
  [TaskPriority.HIGHEST]: 4,
};

export const statusOptions = [
  { value: TaskStatus.TODO, label: "TODO" },
  { value: TaskStatus.IN_PROGRESS, label: "IN PROGRESS" },
  { value: TaskStatus.COMPLETED, label: "COMPLETED" },
] as const;

export const priorityOptions = [
  { value: TaskPriority.LOW, label: "Low" },
  { value: TaskPriority.MEDIUM, label: "Medium" },
  { value: TaskPriority.HIGH, label: "High" },
  { value: TaskPriority.HIGHEST, label: "Highest" },
] as const;
