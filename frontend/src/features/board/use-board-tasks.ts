import { useState, useEffect, useCallback } from "react";
import { Board, Task } from "../../types";
import { boardsAPI, tasksAPI } from "../../services/api";

interface UseBoardTasksReturn {
  boards: Board[];
  isLoading: boolean;
  error: string;
  createTask: (boardId: string, taskData: Partial<Task>) => Promise<void>;
  updateTask: (
    boardId: string,
    taskId: string,
    updates: Partial<Task>
  ) => Promise<void>;
  deleteTask: (boardId: string, taskId: string) => Promise<void>;
}

export function useBoardTasks(): UseBoardTasksReturn {
  const [boards, setBoards] = useState<Board[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchBoards() {
      try {
        const data = await boardsAPI.getBoards();
        if (cancelled) return;
        setBoards(
          [...data].sort(
            (a, b) =>
              new Date(a.createdAt).getTime() -
              new Date(b.createdAt).getTime()
          )
        );
      } catch {
        if (!cancelled) setError("Failed to load boards");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchBoards();
    return () => {
      cancelled = true;
    };
  }, []);

  const createTask = useCallback(
    async (boardId: string, taskData: Partial<Task>) => {
      const newTask = await tasksAPI.createTask(boardId, taskData);
      setBoards((prev) =>
        prev.map((board) =>
          board.id === boardId
            ? { ...board, tasks: [...board.tasks, newTask] }
            : board
        )
      );
    },
    []
  );

  const updateTask = useCallback(
    async (boardId: string, taskId: string, updates: Partial<Task>) => {
      const updatedTask = await tasksAPI.updateTask(
        boardId,
        taskId,
        updates
      );
      setBoards((prev) =>
        prev.map((board) => ({
          ...board,
          tasks: board.tasks
            .filter((t) => t.id !== taskId)
            .concat(
              board.id === updatedTask.board.id ? [updatedTask] : []
            ),
        }))
      );
    },
    []
  );

  const deleteTask = useCallback(
    async (boardId: string, taskId: string) => {
      await tasksAPI.deleteTask(boardId, taskId);
      setBoards((prev) =>
        prev.map((board) =>
          board.id === boardId
            ? {
                ...board,
                tasks: board.tasks.filter((t) => t.id !== taskId),
              }
            : board
        )
      );
    },
    []
  );

  return { boards, isLoading, error, createTask, updateTask, deleteTask };
}
