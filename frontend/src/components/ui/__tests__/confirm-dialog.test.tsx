import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmDialog } from "../confirm-dialog";

describe("ConfirmDialog", () => {
  const defaultProps = {
    title: "Delete this item?",
    onCancel: jest.fn(),
    onConfirm: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders title and default confirm label", () => {
    render(<ConfirmDialog {...defaultProps} />);

    expect(screen.getByText("Delete this item?")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /yes, delete/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /cancel/i })
    ).toBeInTheDocument();
  });

  test("renders custom confirm label", () => {
    render(<ConfirmDialog {...defaultProps} confirmLabel="Remove forever" />);

    expect(
      screen.getByRole("button", { name: "Remove forever" })
    ).toBeInTheDocument();
  });

  test("calls onConfirm when confirm button is clicked", async () => {
    render(<ConfirmDialog {...defaultProps} />);

    await userEvent.click(
      screen.getByRole("button", { name: /yes, delete/i })
    );

    expect(defaultProps.onConfirm).toHaveBeenCalledTimes(1);
  });

  test("calls onCancel when cancel button is clicked", async () => {
    render(<ConfirmDialog {...defaultProps} />);

    await userEvent.click(screen.getByRole("button", { name: /cancel/i }));

    expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
  });
});
