import { Routes, Route } from "react-router-dom";
import { LoginForm } from "./features/auth/login-form";
import { RegisterForm } from "./features/auth/register-form";
import { PrivateRoute } from "./features/auth/private-route";
import { AppLayout } from "./layouts/app-layout";
import { BoardPage } from "./features/board/board-page";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <AppLayout>
              <BoardPage />
            </AppLayout>
          </PrivateRoute>
        }
      />
    </Routes>
  );
}
