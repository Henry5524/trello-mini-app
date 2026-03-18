import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskCard } from "../task-card";
import { createTask } from "../../../test-utils/fixtures";
import { TaskPriority, TaskStatus } from "../../../types";

describe("TaskCard", () => {
  const defaultProps = {
    task: createTask({
      title: "Fix login bug",
      description: "Users cannot log in with SSO",
      priority: TaskPriority.HIGH,
      status: TaskStatus.IN_PROGRESS,
    }),
    onUpdate: jest.fn().mockResolvedValue(undefined),
    onDelete: jest.fn().mockResolvedValue(undefined),
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  test("renders task title and description", () => {
    render(<TaskCard {...defaultProps} />);

    expect(screen.getByText("Fix login bug")).toBeInTheDocument();
    expect(
      screen.getByText("Users cannot log in with SSO")
    ).toBeInTheDocument();
  });

  test("shows 'No due date' when dueDate is absent", () => {
    const task = createTask({ dueDate: undefined });
    render(
      <TaskCard task={task} onUpdate={jest.fn()} onDelete={jest.fn()} />
    );

    expect(screen.getByText("No due date")).toBeInTheDocument();
  });

  test("calls onUpdate when priority is changed", async () => {
    const onUpdate = jest.fn().mockResolvedValue(undefined);
    const task = createTask({ priority: TaskPriority.LOW });

    render(
      <TaskCard task={task} onUpdate={onUpdate} onDelete={jest.fn()} />
    );

    const user = userEvent.setup();
    const [prioritySelect] = screen.getAllByRole("combobox");

    await user.selectOptions(prioritySelect, TaskPriority.HIGH);

    expect(onUpdate).toHaveBeenCalledWith(task.id, {
      priority: TaskPriority.HIGH,
    });
  });

  test("calls onUpdate when status is changed", async () => {
    const onUpdate = jest.fn().mockResolvedValue(undefined);
    const task = createTask({ status: TaskStatus.TODO });

    render(
      <TaskCard task={task} onUpdate={onUpdate} onDelete={jest.fn()} />
    );

    const user = userEvent.setup();
    const selects = screen.getAllByRole("combobox");
    const statusSelect = selects[1];

    await user.selectOptions(statusSelect, TaskStatus.COMPLETED);

    expect(onUpdate).toHaveBeenCalledWith(task.id, {
      status: TaskStatus.COMPLETED,
    });
  });

  test("opens edit modal when edit button is clicked", async () => {
    render(<TaskCard {...defaultProps} />);

    const user = userEvent.setup();
    await user.click(screen.getByTitle("Edit"));

    expect(
      screen.getByRole("heading", { name: /edit task/i })
    ).toBeInTheDocument();
  });

  test("opens confirm dialog and deletes on confirmation", async () => {
    const onDelete = jest.fn().mockResolvedValue(undefined);
    const task = createTask();

    render(
      <TaskCard task={task} onUpdate={jest.fn()} onDelete={onDelete} />
    );

    const user = userEvent.setup();
    await user.click(screen.getByTitle("Delete"));

    expect(screen.getByText(/are you sure/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /yes, delete/i })
    );

    expect(onDelete).toHaveBeenCalledWith(task.id);
  });
});
