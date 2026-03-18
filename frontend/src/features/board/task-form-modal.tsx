import { Formik, Form, Field } from "formik";
import { Task, TaskPriority, TaskStatus } from "../../types";
import { priorityOptions, priorityColors } from "../../utils/constants";
import { ModalOverlay } from "../../components/ui/modal-overlay";
import { FormField } from "../../components/ui/form-field";
import { FormStatusReset } from "../../components/ui/form-status-reset";
import { taskSchema } from "./validation";
import { X } from "lucide-react";

interface TaskFormModalProps {
  onClose: () => void;
  onSubmit: (task: Partial<Task>) => Promise<void>;
  initialTask?: Partial<Task>;
  initialStatus?: TaskStatus;
}

function getDefaultDueDate(): string {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function toDateTimeLocal(value?: string | Date): string {
  if (!value) return getDefaultDueDate();
  if (typeof value === "string") return value.slice(0, 16);
  return value.toISOString().slice(0, 16);
}

const MODAL_LABEL_CLASS = "block text-base font-normal text-gray-700 mb-1";

export function TaskFormModal({
  onClose,
  onSubmit,
  initialTask,
  initialStatus = TaskStatus.TODO,
}: TaskFormModalProps) {
  const isEditing = Boolean(initialTask);

  const initialValues = {
    title: initialTask?.title ?? "",
    description: initialTask?.description ?? "",
    priority: initialTask?.priority ?? TaskPriority.LOW,
    status: initialTask?.status ?? initialStatus,
    dueDate: toDateTimeLocal(initialTask?.dueDate),
  };

  return (
    <ModalOverlay onClose={onClose}>
      <div className="bg-white rounded-md max-w-xl w-full p-8 shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            {isEditing ? "Edit task" : "Create task"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500"
          >
            <X />
          </button>
        </div>

        <Formik
          initialValues={initialValues}
          validationSchema={taskSchema}
          onSubmit={async (values, { setStatus }) => {
            try {
              const { dueDate, ...rest } = values;
              await onSubmit({
                ...rest,
                title: rest.title.trim(),
                ...(dueDate
                  ? { dueDate: new Date(dueDate).toISOString() }
                  : {}),
              });
            } catch {
              setStatus("Failed to save task. Please try again.");
            }
          }}
        >
          {({ values, errors, touched, status, isSubmitting, setFieldValue }) => (
            <Form className="space-y-6">
              <FormStatusReset />
              {status && (
                <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">
                  {status}
                </div>
              )}

              <FormField
                label="Task title"
                name="title"
                error={errors.title}
                touched={touched.title}
                labelClassName={MODAL_LABEL_CLASS}
              >
                <Field
                  type="text"
                  id="title"
                  name="title"
                  className={`block w-full rounded-md border shadow px-4 py-3 text-lg bg-white ${
                    touched.title && errors.title
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  }`}
                  placeholder="Task title"
                  disabled={isSubmitting}
                />
              </FormField>

              <FormField
                label="Description"
                name="description"
                error={errors.description}
                touched={touched.description}
                labelClassName={MODAL_LABEL_CLASS}
              >
                <Field
                  as="textarea"
                  id="description"
                  name="description"
                  rows={5}
                  className="block w-full rounded-md border border-gray-300 shadow focus:border-blue-500 focus:ring-blue-500 px-4 py-3 text-base bg-white"
                  placeholder="Task description"
                  disabled={isSubmitting}
                />
              </FormField>

              <div>
                <label className={MODAL_LABEL_CLASS}>Due date</label>
                <div className="flex items-center gap-2 bg-gray-100 rounded-md px-3 py-2 w-fit">
                  <input
                    type="date"
                    className="bg-transparent outline-none border-none text-gray-700 w-fit"
                    value={values.dueDate.slice(0, 10)}
                    disabled={isSubmitting}
                    onChange={(e) => {
                      const date = e.target.value;
                      setFieldValue(
                        "dueDate",
                        date + values.dueDate.slice(10)
                      );
                    }}
                  />
                  <input
                    type="time"
                    className="bg-transparent outline-none border-none text-gray-700 w-fit"
                    value={values.dueDate.slice(11, 16)}
                    disabled={isSubmitting}
                    onChange={(e) => {
                      const time = e.target.value;
                      setFieldValue(
                        "dueDate",
                        values.dueDate.slice(0, 10) + "T" + time
                      );
                    }}
                  />
                </div>
              </div>

              <div>
                <label className={MODAL_LABEL_CLASS}>Priority</label>
                <div className="flex gap-2">
                  {priorityOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setFieldValue("priority", option.value)}
                      className={`px-4 py-2 rounded-md text-sm font-medium border transition disabled:opacity-50 ${
                        values.priority === option.value
                          ? `${priorityColors[option.value]} border-current ring-2 ring-offset-1 ring-current`
                          : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-8 py-2 text-base font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-2 text-base font-medium text-white bg-green-500 rounded-md hover:bg-green-600 transition disabled:opacity-50"
                >
                  {isEditing ? "Save" : "Create"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </ModalOverlay>
  );
}
