import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Formik, Form, Field } from "formik";
import { useAuth } from "./auth-context";
import { loginSchema } from "./validation";
import { FormField } from "../../components/ui/form-field";
import { FormStatusReset } from "../../components/ui/form-status-reset";

export function LoginForm() {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md">
        <h2 className="text-center text-3xl font-bold text-gray-900">
          Sign in
        </h2>

        <Formik
          initialValues={{ email: "", password: "" }}
          validationSchema={loginSchema}
          onSubmit={async (values, { setStatus }) => {
            try {
              await login({
                email: values.email.trim(),
                password: values.password,
              });
              navigate("/");
            } catch {
              setStatus("Invalid email or password");
            }
          }}
        >
          {({ errors, touched, status, isSubmitting }) => (
            <Form className="mt-8 space-y-6">
              <FormStatusReset />
              {status && (
                <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">
                  {status}
                </div>
              )}
              <div className="space-y-4">
                <FormField
                  label="Email"
                  name="email"
                  error={errors.email}
                  touched={touched.email}
                >
                  <Field
                    id="email"
                    name="email"
                    type="email"
                    className={`input mt-1 ${
                      touched.email && errors.email
                        ? "border-red-500 focus:ring-red-500"
                        : ""
                    }`}
                    placeholder="example@email.com"
                    disabled={isSubmitting}
                  />
                </FormField>
                <FormField
                  label="Password"
                  name="password"
                  error={errors.password}
                  touched={touched.password}
                >
                  <Field
                    id="password"
                    name="password"
                    type="password"
                    className={`input mt-1 ${
                      touched.password && errors.password
                        ? "border-red-500 focus:ring-red-500"
                        : ""
                    }`}
                    placeholder="••••••••"
                    disabled={isSubmitting}
                  />
                </FormField>
              </div>

              <div className="flex flex-col space-y-3">
                <button
                  type="submit"
                  className="btn btn-primary w-full disabled:opacity-50"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Signing in..." : "Sign in"}
                </button>
                <Link
                  to="/register"
                  className="text-center text-sm text-primary hover:text-primary/80"
                >
                  Don't have an account? Sign up
                </Link>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
