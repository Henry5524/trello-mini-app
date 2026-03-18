import { Task } from "../../types";
import { TaskCard } from "./task-card";
import { priorityOrder } from "../../utils/constants";

interface StatusColumnProps {
  label: string;
  tasks: Array<{ task: Task; boardId: string }>;
  onUpdate: (
    boardId: string,
    taskId: string,
    updates: Partial<Task>
  ) => Promise<void>;
  onDelete: (boardId: string, taskId: string) => Promise<void>;
}

export function StatusColumn({
  label,
  tasks,
  onUpdate,
  onDelete,
}: StatusColumnProps) {
  const sortedTasks = [...tasks].sort(
    (a, b) =>
      priorityOrder[a.task.priority] - priorityOrder[b.task.priority]
  );

  return (
    <div className="bg-[#DDDFE7] rounded-lg p-4">
      <h2 className="text-lg font-semibold text-gray-700 mb-4">{label}</h2>
      <div className="space-y-4">
        {sortedTasks.map(({ task, boardId }) => (
          <TaskCard
            key={task.id}
            task={task}
            onUpdate={(taskId, updates) =>
              onUpdate(boardId, taskId, updates)
            }
            onDelete={(taskId) => onDelete(boardId, taskId)}
          />
        ))}
      </div>
    </div>
  );
}
