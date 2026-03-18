import { renderHook, waitFor, act } from "@testing-library/react";
import { useBoardTasks } from "../use-board-tasks";
import { boardsAPI, tasksAPI } from "../../../services/api";
import { createBoard, createTask } from "../../../test-utils/fixtures";
import { TaskStatus } from "../../../types";

jest.mock("../../../services/api", () => ({
  boardsAPI: { getBoards: jest.fn() },
  tasksAPI: {
    createTask: jest.fn(),
    updateTask: jest.fn(),
    deleteTask: jest.fn(),
  },
}));

const mockGetBoards = boardsAPI.getBoards as jest.Mock;
const mockCreateTask = tasksAPI.createTask as jest.Mock;
const mockUpdateTask = tasksAPI.updateTask as jest.Mock;
const mockDeleteTask = tasksAPI.deleteTask as jest.Mock;

describe("useBoardTasks", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("fetches and sorts boards by creation date on mount", async () => {
    const older = createBoard({
      id: "b-old",
      createdAt: "2025-01-01T00:00:00.000Z",
    });
    const newer = createBoard({
      id: "b-new",
      createdAt: "2025-06-01T00:00:00.000Z",
    });
    mockGetBoards.mockResolvedValue([newer, older]);

    const { result } = renderHook(() => useBoardTasks());

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.boards).toHaveLength(2);
    expect(result.current.boards[0].id).toBe("b-old");
    expect(result.current.boards[1].id).toBe("b-new");
    expect(result.current.error).toBe("");
  });

  test("sets error when fetch fails", async () => {
    mockGetBoards.mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useBoardTasks());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBe("Failed to load boards");
    expect(result.current.boards).toHaveLength(0);
  });

  test("createTask appends task to the correct board", async () => {
    const board = createBoard({ id: "b1", tasks: [] });
    mockGetBoards.mockResolvedValue([board]);

    const newTask = createTask({
      id: "t-new",
      board: { id: "b1", title: "Test Board" },
    });
    mockCreateTask.mockResolvedValue(newTask);

    const { result } = renderHook(() => useBoardTasks());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.createTask("b1", { title: "New Task" });
    });

    expect(result.current.boards[0].tasks).toHaveLength(1);
    expect(result.current.boards[0].tasks[0].id).toBe("t-new");
    expect(mockCreateTask).toHaveBeenCalledWith("b1", {
      title: "New Task",
    });
  });

  test("updateTask replaces the task in its board", async () => {
    const task = createTask({ id: "t1", title: "Original" });
    const board = createBoard({ id: "b1", tasks: [task] });
    mockGetBoards.mockResolvedValue([board]);

    const updatedTask = createTask({
      id: "t1",
      title: "Updated",
      status: TaskStatus.COMPLETED,
      board: { id: "b1", title: "Test Board" },
    });
    mockUpdateTask.mockResolvedValue(updatedTask);

    const { result } = renderHook(() => useBoardTasks());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.updateTask("b1", "t1", {
        status: TaskStatus.COMPLETED,
      });
    });

    expect(result.current.boards[0].tasks).toHaveLength(1);
    expect(result.current.boards[0].tasks[0].title).toBe("Updated");
    expect(result.current.boards[0].tasks[0].status).toBe(
      TaskStatus.COMPLETED
    );
  });

  test("deleteTask removes task from the board", async () => {
    const task = createTask({ id: "t1" });
    const board = createBoard({ id: "b1", tasks: [task] });
    mockGetBoards.mockResolvedValue([board]);
    mockDeleteTask.mockResolvedValue(undefined);

    const { result } = renderHook(() => useBoardTasks());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.deleteTask("b1", "t1");
    });

    expect(result.current.boards[0].tasks).toHaveLength(0);
    expect(mockDeleteTask).toHaveBeenCalledWith("b1", "t1");
  });
});
