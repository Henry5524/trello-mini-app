import { screen } from "@testing-library/react";
import { Routes, Route } from "react-router-dom";
import { renderWithRouter } from "../../../test-utils/render";
import { PrivateRoute } from "../private-route";
import { useAuth } from "../auth-context";

jest.mock("../auth-context", () => ({
  useAuth: jest.fn(),
}));

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

const defaultAuth = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  login: jest.fn(),
  register: jest.fn(),
  logout: jest.fn(),
};

describe("PrivateRoute", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("shows loading state while auth is being verified", () => {
    mockUseAuth.mockReturnValue({ ...defaultAuth, isLoading: true });

    renderWithRouter(
      <PrivateRoute>
        <div>Protected</div>
      </PrivateRoute>
    );

    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(screen.queryByText("Protected")).not.toBeInTheDocument();
  });

  test("redirects to /login when not authenticated", () => {
    mockUseAuth.mockReturnValue({
      ...defaultAuth,
      isLoading: false,
      isAuthenticated: false,
    });

    renderWithRouter(
      <Routes>
        <Route
          path="/"
          element={
            <PrivateRoute>
              <div>Protected</div>
            </PrivateRoute>
          }
        />
        <Route path="/login" element={<div>Login Page</div>} />
      </Routes>
    );

    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(screen.queryByText("Protected")).not.toBeInTheDocument();
  });

  test("renders children when authenticated", () => {
    mockUseAuth.mockReturnValue({
      ...defaultAuth,
      isLoading: false,
      isAuthenticated: true,
    });

    renderWithRouter(
      <PrivateRoute>
        <div>Protected Content</div>
      </PrivateRoute>
    );

    expect(screen.getByText("Protected Content")).toBeInTheDocument();
  });
});
