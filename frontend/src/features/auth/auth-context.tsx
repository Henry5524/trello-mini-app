import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { authAPI } from "../../services/api";
import { LoginCredentials, RegisterCredentials, User } from "../../types";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

const TOKEN_KEY = "token";
const USER_ID_KEY = "userId";
const USER_NAME_KEY = "userName";

function saveToStorage(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_ID_KEY, user.id);
  localStorage.setItem(USER_NAME_KEY, user.firstName);
}

function clearStorage() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_ID_KEY);
  localStorage.removeItem(USER_NAME_KEY);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    clearStorage();
    setUser(null);
  }, []);

  useEffect(() => {
    const verifyAuth = async () => {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const userData = await authAPI.getMe();
        setUser(userData);
      } catch {
        clearStorage();
      } finally {
        setIsLoading(false);
      }
    };
    verifyAuth();
  }, []);

  useEffect(() => {
    const handleForceLogout = () => logout();
    window.addEventListener("auth:force-logout", handleForceLogout);
    return () =>
      window.removeEventListener("auth:force-logout", handleForceLogout);
  }, [logout]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { accessToken, user: userData } =
      await authAPI.login(credentials);
    saveToStorage(accessToken, userData);
    setUser(userData);
  }, []);

  const register = useCallback(async (credentials: RegisterCredentials) => {
    const { accessToken, user: userData } =
      await authAPI.register(credentials);
    saveToStorage(accessToken, userData);
    setUser(userData);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
