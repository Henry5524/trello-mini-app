import * as Yup from "yup";
import { TaskPriority, TaskStatus } from "../../types";

export const taskSchema = Yup.object({
  title: Yup.string().trim().required("Task title is required"),
  description: Yup.string().defined(),
  priority: Yup.string()
    .required("Priority is required")
    .oneOf(
      Object.values(TaskPriority) as string[],
      "Select a valid priority"
    ),
  status: Yup.string()
    .required("Status is required")
    .oneOf(Object.values(TaskStatus) as string[], "Select a valid status"),
  dueDate: Yup.string().defined(),
});
