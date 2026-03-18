interface FormFieldProps {
  label: string;
  name: string;
  error?: string;
  touched?: boolean;
  children: React.ReactNode;
  labelClassName?: string;
}

export function FormField({
  label,
  name,
  error,
  touched,
  children,
  labelClassName = "block text-sm font-medium text-gray-700",
}: FormFieldProps) {
  const showError = touched && error;

  return (
    <div>
      <label htmlFor={name} className={labelClassName}>
        {label}
      </label>
      {children}
      {showError && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}
