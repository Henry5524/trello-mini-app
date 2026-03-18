import { useFormikContext } from "formik";
import { useEffect, useRef } from "react";

/**
 * Clears Formik's form-level status (e.g. API error banners)
 * whenever any field value changes. Drop this inside a <Form>.
 */
export function FormStatusReset() {
  const { status, setStatus, values } = useFormikContext();
  const prevValues = useRef(values);

  useEffect(() => {
    if (prevValues.current !== values && status) {
      setStatus(undefined);
    }
    prevValues.current = values;
  }, [values, status, setStatus]);

  return null;
}
