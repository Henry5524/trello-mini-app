import { LayoutGrid, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/auth-context";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen">
      <header className="bg-transparent/30 shadow">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <LayoutGrid color="white" />
              <h1 className="ml-2 text-xl font-semibold text-white">
                Task Flow
              </h1>
            </div>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-red-900/70 hover:bg-red-700 rounded-md transition-colors duration-150"
            >
              <LogOut size={16} color="white" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto py-6">{children}</main>
    </div>
  );
}
