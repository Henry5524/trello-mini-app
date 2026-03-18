import { render, screen } from "@testing-library/react";
import { StatusColumn } from "../status-column";
import { createTask } from "../../../test-utils/fixtures";
import { TaskPriority } from "../../../types";

describe("StatusColumn", () => {
  test("renders column label and task titles", () => {
    const tasks = [
      { task: createTask({ id: "t1", title: "First" }), boardId: "b1" },
      { task: createTask({ id: "t2", title: "Second" }), boardId: "b1" },
    ];

    render(
      <StatusColumn
        label="TODO"
        tasks={tasks}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "TODO" })
    ).toBeInTheDocument();
    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.getByText("Second")).toBeInTheDocument();
  });

  test("sorts tasks by priority (low to high)", () => {
    const tasks = [
      {
        task: createTask({
          id: "t-high",
          title: "High Task",
          priority: TaskPriority.HIGH,
        }),
        boardId: "b1",
      },
      {
        task: createTask({
          id: "t-low",
          title: "Low Task",
          priority: TaskPriority.LOW,
        }),
        boardId: "b1",
      },
    ];

    render(
      <StatusColumn
        label="TODO"
        tasks={tasks}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    const headings = screen.getAllByRole("heading", { level: 3 });
    expect(headings[0]).toHaveTextContent("Low Task");
    expect(headings[1]).toHaveTextContent("High Task");
  });

  test("renders empty column without errors", () => {
    render(
      <StatusColumn
        label="COMPLETED"
        tasks={[]}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "COMPLETED" })
    ).toBeInTheDocument();
  });
});
