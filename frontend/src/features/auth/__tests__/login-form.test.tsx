import { screen } from "@testing-library/react";
import { renderWithRouter } from "../../../test-utils/render";
import { LoginForm } from "../login-form";
import { useAuth } from "../auth-context";

jest.mock("../auth-context", () => ({
  useAuth: jest.fn(),
}));

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("LoginForm", () => {
  const mockLogin = jest.fn();

  beforeEach(() => {
    mockUseAuth.mockReturnValue({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      login: mockLogin,
      register: jest.fn(),
      logout: jest.fn(),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test("renders sign in heading and form fields", () => {
    renderWithRouter(<LoginForm />);

    expect(
      screen.getByRole("heading", { name: /sign in/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in/i })
    ).toBeInTheDocument();
  });

  test("submits credentials when form is submitted", async () => {
    mockLogin.mockResolvedValue(undefined);
    const { user } = renderWithRouter(<LoginForm />);

    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText(/password/i), "secret123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(mockLogin).toHaveBeenCalledWith({
      email: "test@example.com",
      password: "secret123",
    });
  });

  test("shows error message on login failure", async () => {
    mockLogin.mockRejectedValue(new Error("Unauthorized"));
    const { user } = renderWithRouter(<LoginForm />);

    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText(/password/i), "wrong");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      await screen.findByText(/invalid email or password/i)
    ).toBeInTheDocument();
  });

  test("clears error when user modifies input", async () => {
    mockLogin.mockRejectedValue(new Error("fail"));
    const { user } = renderWithRouter(<LoginForm />);

    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText(/password/i), "wrong");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      await screen.findByText(/invalid email or password/i)
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email/i), "a");

    expect(
      screen.queryByText(/invalid email or password/i)
    ).not.toBeInTheDocument();
  });

  test("has link to register page", () => {
    renderWithRouter(<LoginForm />);

    const link = screen.getByRole("link", { name: /sign up/i });
    expect(link).toHaveAttribute("href", "/register");
  });
});
