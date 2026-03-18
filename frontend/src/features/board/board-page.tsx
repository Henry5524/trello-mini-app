import { useState, useMemo } from "react";
import { Task, TaskStatus } from "../../types";
import { useBoardTasks } from "./use-board-tasks";
import { StatusColumn } from "./status-column";
import { TaskFormModal } from "./task-form-modal";
import { statusOptions } from "../../utils/constants";
import { useAuth } from "../auth/auth-context";
import { Plus } from "lucide-react";

export function BoardPage() {
  const { user } = useAuth();
  const { boards, isLoading, error, createTask, updateTask, deleteTask } =
    useBoardTasks();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const defaultBoardId = boards[0]?.id;

  const tasksByStatus = useMemo(() => {
    const result: Record<
      TaskStatus,
      Array<{ task: Task; boardId: string }>
    > = {
      [TaskStatus.TODO]: [],
      [TaskStatus.IN_PROGRESS]: [],
      [TaskStatus.COMPLETED]: [],
    };

    for (const board of boards) {
      for (const task of board.tasks) {
        result[task.status]?.push({ task, boardId: board.id });
      }
    }

    return result;
  }, [boards]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-white font-bold text-xl">
          {user?.firstName ?? "User"}'s board
        </h2>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          disabled={!defaultBoardId}
          className="px-4 py-2 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 flex items-center space-x-2 disabled:opacity-50"
        >
          <Plus size={16} />
          <span>Create new task</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {statusOptions.map(({ value, label }) => (
          <StatusColumn
            key={value}
            label={label}
            tasks={tasksByStatus[value]}
            onUpdate={updateTask}
            onDelete={deleteTask}
          />
        ))}
      </div>

      {isCreateModalOpen && defaultBoardId && (
        <TaskFormModal
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={async (taskData) => {
            await createTask(defaultBoardId, taskData);
            setIsCreateModalOpen(false);
          }}
          initialStatus={TaskStatus.TODO}
        />
      )}
    </div>
  );
}
