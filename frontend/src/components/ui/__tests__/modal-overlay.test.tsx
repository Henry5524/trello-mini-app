import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ModalOverlay } from "../modal-overlay";

describe("ModalOverlay", () => {
  test("renders children", () => {
    render(
      <ModalOverlay onClose={jest.fn()}>
        <div>Modal Content</div>
      </ModalOverlay>
    );

    expect(screen.getByText("Modal Content")).toBeInTheDocument();
  });

  test("calls onClose when Escape key is pressed", async () => {
    const onClose = jest.fn();
    render(
      <ModalOverlay onClose={onClose}>
        <div>Content</div>
      </ModalOverlay>
    );

    await userEvent.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("calls onClose when backdrop is clicked", () => {
    const onClose = jest.fn();
    const { container } = render(
      <ModalOverlay onClose={onClose}>
        <div>Content</div>
      </ModalOverlay>
    );

    fireEvent.mouseDown(container.firstElementChild!);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("does not call onClose when content area is clicked", () => {
    const onClose = jest.fn();
    render(
      <ModalOverlay onClose={onClose}>
        <div>Content</div>
      </ModalOverlay>
    );

    fireEvent.mouseDown(screen.getByText("Content"));

    expect(onClose).not.toHaveBeenCalled();
  });
});
