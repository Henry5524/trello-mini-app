import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BoardPage } from "../board-page";
import { useBoardTasks } from "../use-board-tasks";
import { useAuth } from "../../auth/auth-context";
import { createBoard, createTask, createUser } from "../../../test-utils/fixtures";
import { TaskStatus } from "../../../types";

jest.mock("../use-board-tasks", () => ({
  useBoardTasks: jest.fn(),
}));

jest.mock("../../auth/auth-context", () => ({
  useAuth: jest.fn(),
}));

const mockUseBoardTasks = useBoardTasks as jest.MockedFunction<
  typeof useBoardTasks
>;
const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("BoardPage", () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({
      user: createUser(),
      isAuthenticated: true,
      isLoading: false,
      login: jest.fn(),
      register: jest.fn(),
      logout: jest.fn(),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  function mockBoardState(
    overrides?: Partial<ReturnType<typeof useBoardTasks>>
  ) {
    mockUseBoardTasks.mockReturnValue({
      boards: [],
      isLoading: false,
      error: "",
      createTask: jest.fn(),
      updateTask: jest.fn(),
      deleteTask: jest.fn(),
      ...overrides,
    });
  }

  test("shows loading state", () => {
    mockBoardState({ isLoading: true });

    render(<BoardPage />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  test("shows error state", () => {
    mockBoardState({ error: "Failed to load boards" });

    render(<BoardPage />);

    expect(screen.getByText("Failed to load boards")).toBeInTheDocument();
  });

  test("renders user name in heading", () => {
    mockBoardState({
      boards: [createBoard()],
    });

    render(<BoardPage />);

    expect(screen.getByText("John's board")).toBeInTheDocument();
  });

  test("renders all three status columns", () => {
    mockBoardState({
      boards: [createBoard()],
    });

    render(<BoardPage />);

    expect(screen.getByText("TODO")).toBeInTheDocument();
    expect(screen.getByText("IN PROGRESS")).toBeInTheDocument();
    expect(screen.getByText("COMPLETED")).toBeInTheDocument();
  });

  test("renders tasks distributed across status columns", () => {
    const todoTask = createTask({
      id: "t1",
      title: "Todo Item",
      status: TaskStatus.TODO,
    });
    const doneTask = createTask({
      id: "t2",
      title: "Done Item",
      status: TaskStatus.COMPLETED,
    });

    mockBoardState({
      boards: [createBoard({ tasks: [todoTask, doneTask] })],
    });

    render(<BoardPage />);

    expect(screen.getByText("Todo Item")).toBeInTheDocument();
    expect(screen.getByText("Done Item")).toBeInTheDocument();
  });

  test("opens create task modal on button click", async () => {
    mockBoardState({
      boards: [createBoard()],
    });

    render(<BoardPage />);

    const user = userEvent.setup();
    await user.click(
      screen.getByRole("button", { name: /create new task/i })
    );

    expect(
      screen.getByRole("heading", { name: /create task/i })
    ).toBeInTheDocument();
  });

  test("disables create button when no boards exist", () => {
    mockBoardState({ boards: [] });

    render(<BoardPage />);

    expect(
      screen.getByRole("button", { name: /create new task/i })
    ).toBeDisabled();
  });
});
