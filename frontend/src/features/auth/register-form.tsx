import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Formik, Form, Field } from "formik";
import { AxiosError } from "axios";
import { useAuth } from "./auth-context";
import { registerSchema } from "./validation";
import { FormField } from "../../components/ui/form-field";
import { FormStatusReset } from "../../components/ui/form-status-reset";

export function RegisterForm() {
  const navigate = useNavigate();
  const { isAuthenticated, register } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md">
        <h2 className="text-center text-3xl font-bold text-gray-900">
          Create account
        </h2>

        <Formik
          initialValues={{
            firstName: "",
            lastName: "",
            email: "",
            password: "",
          }}
          validationSchema={registerSchema}
          onSubmit={async (values, { setStatus }) => {
            try {
              await register({
                firstName: values.firstName.trim(),
                lastName: values.lastName.trim(),
                email: values.email.trim(),
                password: values.password,
              });
              navigate("/");
            } catch (err) {
              const axiosError = err as AxiosError<{ message: string }>;
              if (axiosError.response?.status === 409) {
                setStatus("An account with this email already exists");
              } else {
                setStatus("Registration failed. Please try again.");
              }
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
                  label="First name"
                  name="firstName"
                  error={errors.firstName}
                  touched={touched.firstName}
                >
                  <Field
                    id="firstName"
                    name="firstName"
                    type="text"
                    className={`input mt-1 ${
                      touched.firstName && errors.firstName
                        ? "border-red-500 focus:ring-red-500"
                        : ""
                    }`}
                    placeholder="John"
                    disabled={isSubmitting}
                  />
                </FormField>
                <FormField
                  label="Last name"
                  name="lastName"
                  error={errors.lastName}
                  touched={touched.lastName}
                >
                  <Field
                    id="lastName"
                    name="lastName"
                    type="text"
                    className={`input mt-1 ${
                      touched.lastName && errors.lastName
                        ? "border-red-500 focus:ring-red-500"
                        : ""
                    }`}
                    placeholder="Doe"
                    disabled={isSubmitting}
                  />
                </FormField>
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
                  label="Password (minimum 6 characters)"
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
                  {isSubmitting ? "Creating account..." : "Create account"}
                </button>
                <Link
                  to="/login"
                  className="text-center text-sm text-primary hover:text-primary/80"
                >
                  Already have an account? Sign in
                </Link>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
