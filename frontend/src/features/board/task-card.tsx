import { useState } from "react";
import { Task, TaskPriority, TaskStatus } from "../../types";
import { TaskFormModal } from "./task-form-modal";
import { ConfirmDialog } from "../../components/ui/confirm-dialog";
import {
  priorityColors,
  priorityOptions,
  statusOptions,
} from "../../utils/constants";
import { formatDate } from "../../utils/date";
import { Calendar, Edit, Trash } from "lucide-react";

interface TaskCardProps {
  task: Task;
  onUpdate: (taskId: string, updates: Partial<Task>) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
}

export function TaskCard({ task, onUpdate, onDelete }: TaskCardProps) {
  const [activeModal, setActiveModal] = useState<
    "edit" | "delete" | null
  >(null);

  const handleFieldChange = async (updates: Partial<Task>) => {
    try {
      await onUpdate(task.id, updates);
    } catch {
      // State unchanged on error; component re-renders with current values
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 space-y-3 relative">
      <div className="absolute top-2 right-2 flex space-x-2">
        <button
          title="Edit"
          onClick={() => setActiveModal("edit")}
          className="text-blue-500 hover:text-blue-700"
        >
          <Edit size={18} />
        </button>
        <button
          title="Delete"
          onClick={() => setActiveModal("delete")}
          className="text-red-500 hover:text-red-700"
        >
          <Trash size={18} />
        </button>
      </div>

      <select
        value={task.priority}
        onChange={(e) =>
          handleFieldChange({
            priority: e.target.value as TaskPriority,
          })
        }
        className={`px-3 py-1 text-sm font-medium rounded-md border-none cursor-pointer ${priorityColors[task.priority]}`}
      >
        {priorityOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <div className="space-y-2">
        <h3 className="text-lg font-medium text-gray-900">{task.title}</h3>
        {task.description && (
          <p className="text-gray-600">{task.description}</p>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 gap-2">
        <div
          className={`flex items-center space-x-2 text-sm px-3 py-1 rounded-md ${
            task.priority === TaskPriority.HIGHEST ||
            task.priority === TaskPriority.HIGH
              ? "bg-red-50 text-red-700"
              : "bg-gray-200 text-gray-500"
          }`}
        >
          <Calendar size={16} />
          <span className="text-xs">
            {task.dueDate
              ? formatDate(task.dueDate)
              : "No due date"}
          </span>
          {task.dueDate && (
            <span className="text-xs">
              {new Date(task.dueDate).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
        </div>

        <select
          value={task.status}
          onChange={(e) =>
            handleFieldChange({
              status: e.target.value as TaskStatus,
            })
          }
          className={`text-sm rounded-md px-3 py-1 border border-gray-300 focus:outline-none ${
            task.status === TaskStatus.COMPLETED
              ? "bg-green-50"
              : task.status === TaskStatus.IN_PROGRESS
                ? "bg-blue-50"
                : "bg-gray-50"
          }`}
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {activeModal === "edit" && (
        <TaskFormModal
          initialTask={task}
          onClose={() => setActiveModal(null)}
          onSubmit={async (updates) => {
            await onUpdate(task.id, updates);
            setActiveModal(null);
          }}
        />
      )}

      {activeModal === "delete" && (
        <ConfirmDialog
          title="Are you sure you want to delete this task?"
          onCancel={() => setActiveModal(null)}
          onConfirm={async () => {
            await onDelete(task.id);
            setActiveModal(null);
          }}
        />
      )}
    </div>
  );
}
