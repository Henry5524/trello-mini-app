import { screen } from "@testing-library/react";
import { renderWithRouter } from "../../../test-utils/render";
import { RegisterForm } from "../register-form";
import { useAuth } from "../auth-context";

jest.mock("../auth-context", () => ({
  useAuth: jest.fn(),
}));

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("RegisterForm", () => {
  const mockRegister = jest.fn();

  beforeEach(() => {
    mockUseAuth.mockReturnValue({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      login: jest.fn(),
      register: mockRegister,
      logout: jest.fn(),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  async function fillAndSubmitForm(
    user: ReturnType<typeof renderWithRouter>["user"]
  ) {
    await user.type(screen.getByLabelText(/first name/i), "John");
    await user.type(screen.getByLabelText(/last name/i), "Doe");
    await user.type(screen.getByLabelText(/email/i), "john@example.com");
    await user.type(screen.getByLabelText(/password/i), "secret123");
    await user.click(
      screen.getByRole("button", { name: /create account/i })
    );
  }

  test("renders create account heading and all fields", () => {
    renderWithRouter(<RegisterForm />);

    expect(
      screen.getByRole("heading", { name: /create account/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  test("submits all credentials on form submission", async () => {
    mockRegister.mockResolvedValue(undefined);
    const { user } = renderWithRouter(<RegisterForm />);

    await fillAndSubmitForm(user);

    expect(mockRegister).toHaveBeenCalledWith({
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      password: "secret123",
    });
  });

  test("shows conflict error for 409 response", async () => {
    const error = new Error("Conflict") as any;
    error.response = { status: 409, data: { message: "Conflict" } };
    mockRegister.mockRejectedValue(error);

    const { user } = renderWithRouter(<RegisterForm />);
    await fillAndSubmitForm(user);

    expect(
      await screen.findByText(/already exists/i)
    ).toBeInTheDocument();
  });

  test("shows generic error for non-409 failures", async () => {
    mockRegister.mockRejectedValue(new Error("Server error"));

    const { user } = renderWithRouter(<RegisterForm />);
    await fillAndSubmitForm(user);

    expect(
      await screen.findByText(/registration failed/i)
    ).toBeInTheDocument();
  });

  test("has link to login page", () => {
    renderWithRouter(<RegisterForm />);

    const link = screen.getByRole("link", { name: /sign in/i });
    expect(link).toHaveAttribute("href", "/login");
  });
});
