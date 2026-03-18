# Frontend Architecture

## Overview

The frontend is a **React 19** single-page application built with **TypeScript** and bootstrapped with **Create React App**. It provides the user interface for a Trello-like task management board — authentication screens, a three-column Kanban view, and modal-based task management. Styling is handled by **Tailwind CSS**, forms by **Formik + Yup**, and HTTP communication by **Axios**.

## Folder Structure

```
src/
├── index.tsx                          # Entry point: providers, router, render
├── index.css                          # Global styles, Tailwind directives, custom classes
├── App.tsx                            # Route definitions
├── types/
│   └── index.ts                       # Shared TypeScript interfaces and enums
├── services/
│   └── api.ts                         # Axios client, interceptors, API wrappers
├── layouts/
│   └── app-layout.tsx                 # Authenticated page shell (header, sign-out)
├── components/
│   └── ui/
│       ├── form-field.tsx             # Reusable labeled form input
│       ├── form-status-reset.tsx      # Auto-clear Formik status on value change
│       ├── confirm-dialog.tsx         # Confirmation dialog with cancel/confirm
│       ├── modal-overlay.tsx          # Modal backdrop with Escape and click-outside
│       └── __tests__/                 # Component tests
├── features/
│   ├── auth/
│   │   ├── auth-context.tsx           # AuthProvider, useAuth hook, token management
│   │   ├── login-form.tsx             # Login page with Formik
│   │   ├── register-form.tsx          # Registration page with Formik
│   │   ├── private-route.tsx          # Auth guard wrapper
│   │   ├── validation.ts             # Yup schemas for auth forms
│   │   └── __tests__/                # Auth component tests
│   └── board/
│       ├── board-page.tsx             # Main board view with three columns
│       ├── status-column.tsx          # Single status column rendering sorted tasks
│       ├── task-card.tsx              # Task display with inline actions
│       ├── task-form-modal.tsx        # Create/edit task modal form
│       ├── use-board-tasks.ts         # Custom hook for board/task state and API calls
│       ├── validation.ts             # Yup schema for task form
│       └── __tests__/                # Board component and hook tests
├── utils/
│   ├── constants.ts                   # Status/priority option maps
│   ├── date.ts                        # Date formatting helper
│   └── __tests__/                     # Utility tests
└── test-utils/
    ├── render.tsx                     # renderWithRouter test helper
    └── fixtures.ts                    # createUser, createTask, createBoard factories
```

## Feature-Based Organization

The `features/` directory groups code by domain rather than by technical role:

- **`features/auth/`** — everything related to authentication: context provider, login/register forms, private route guard, and validation schemas.
- **`features/board/`** — everything related to the board view: page component, columns, task cards, task form modal, data-fetching hook, and validation.

Each feature is self-contained with its own components, hooks, validation logic, and tests. Shared concerns (API client, types, UI primitives) live outside `features/`.

## Routing

Routing uses **React Router v7** with `BrowserRouter` wrapping the application at the top level.

| Path | Component | Protected | Description |
|------|-----------|-----------|-------------|
| `/login` | `LoginForm` | No | Login page |
| `/register` | `RegisterForm` | No | Registration page |
| `/` | `BoardPage` | Yes | Main board view |

### Route Protection

`PrivateRoute` wraps protected content and checks `useAuth()`:

- **Loading** — while `isLoading` is true (token verification in progress), a loading indicator is shown.
- **Unauthenticated** — redirects to `/login` via `<Navigate to="/login" replace />`.
- **Authenticated** — renders children wrapped in `AppLayout`.

Auth form pages perform the inverse check — if `isAuthenticated` is already true, they redirect to `/`.

## Authentication Flow

### AuthContext

`AuthProvider` manages the entire auth lifecycle through React Context:

**State:** `user`, `isAuthenticated`, `isLoading`

**Actions:** `login(credentials)`, `register(credentials)`, `logout()`

### Token Management

- **Storage:** JWT token, user ID, and user first name are stored in `localStorage` under keys `token`, `userId`, `userName`.
- **On mount:** `AuthProvider` checks for an existing token and calls `GET /auth/me` to verify it. If valid, the user is restored. If invalid, storage is cleared.
- **On login/register:** the API response contains `accessToken` and `user`. Both are saved to localStorage and state.
- **On logout:** localStorage is cleared and the user is set to `null`.

### Force Logout

The API interceptor listens for 401 responses on non-auth endpoints and dispatches a custom `auth:force-logout` window event. The `AuthProvider` listens for this event and triggers `logout()`, ensuring the user is redirected to login when their token expires mid-session.

## Board and Task Flow

### Data Flow

`BoardPage` uses the `useBoardTasks()` custom hook which:

1. Fetches all boards (with tasks) on mount via `GET /boards`
2. Sorts boards by `createdAt` to maintain stable column order
3. Exposes `boards`, `isLoading`, `error`, and three mutation functions

### Board View Layout

The board page renders three `StatusColumn` components — one each for Todo, In Progress, and Completed. Tasks are grouped by their `status` field, not by which board object they belong to. Each column sorts its tasks by priority (Highest first).

### Task Operations

| Action | Behavior |
|--------|----------|
| **Create** | Opens `TaskFormModal`. Submits `POST /boards/:boardId/tasks` using the first board's ID. Backend always places the task in the Todo board. |
| **Edit** | Opens `TaskFormModal` pre-filled with task data. Submits `PUT /boards/:boardId/tasks/:id`. |
| **Status change** | Inline select on `TaskCard`. Triggers update — backend moves the task to the matching board. |
| **Priority change** | Inline select on `TaskCard`. Triggers update in place. |
| **Delete** | Shows `ConfirmDialog`. On confirm, calls `DELETE /boards/:boardId/tasks/:id`. |

After each mutation, the hook updates local state optimistically by refetching boards from the API.

## API Layer

### Client Setup

`services/api.ts` creates a single Axios instance:

```
Base URL:     process.env.REACT_APP_SERVER_URL
Content-Type: application/json
```

### Interceptors

- **Request:** attaches `Authorization: Bearer <token>` from localStorage when a token exists.
- **Response:** on 401 errors for non-auth endpoints, dispatches `auth:force-logout` to trigger logout.

### API Namespaces

**`authAPI`**

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/auth/login` | Authenticate user |
| POST | `/auth/register` | Create account |
| GET | `/auth/me` | Verify token and get profile |

**`boardsAPI`**

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/boards` | List boards with tasks |
| GET | `/boards/:id` | Get single board |
| POST | `/boards` | Create board |
| PUT | `/boards/:id` | Update board |
| DELETE | `/boards/:id` | Delete board |

**`tasksAPI`**

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/boards/:boardId/tasks` | List tasks for board |
| POST | `/boards/:boardId/tasks` | Create task |
| PUT | `/boards/:boardId/tasks/:taskId` | Update task |
| DELETE | `/boards/:boardId/tasks/:taskId` | Delete task |

## State Management

The application uses two state management approaches:

1. **React Context** — `AuthContext` holds authentication state (user, token status, auth methods). It is provided at the root level and consumed by auth forms, the private route guard, and the app layout.

2. **Local component state** — board and task data is managed via `useState` inside the `useBoardTasks()` hook, scoped to the `BoardPage` component tree. There is no global store (no Redux, Zustand, or similar).

This approach works well for the application's scope — auth state is truly global while board data is only needed in the single board view.

## Form Handling

All forms use **Formik** for state management and **Yup** for schema validation.

### Auth Forms

- `loginSchema` — email (required, valid format), password (required)
- `registerSchema` — firstName (min 2), lastName (min 2), email (required, valid format), password (min 6)

### Task Form

- `taskSchema` — title (required), description (optional), priority (enum), status (enum), dueDate (optional)

### Error Display

- Validation errors appear below each field via Formik's `touched` + `errors` state.
- API errors are set via `setStatus()` and displayed as a banner at the top of the form.
- `FormStatusReset` component clears the status message whenever form values change, preventing stale error messages.

## Shared UI Components

### `FormField`

Wraps a label and input with consistent styling. Displays validation errors from Formik.

### `ModalOverlay`

Provides a modal backdrop. Handles closing via Escape key press and backdrop click. Content clicks do not propagate to the backdrop.

### `ConfirmDialog`

A confirmation prompt with customizable title and confirm button label. Used for delete confirmations.

### `FormStatusReset`

A Formik helper component (renders nothing) that watches `values` and clears `status` when they change.

## Layouts

### `AppLayout`

Wraps the authenticated board view with:

- A header containing the app logo/title ("Task Flow") and user greeting
- A sign-out button that calls `logout()` from `useAuth()`
- A main content area for the page component

Auth pages (login, register) do not use this layout — they render standalone with their own centered card design.

## Error and Loading States

| Scenario | Handling |
|----------|----------|
| Token verification on mount | `PrivateRoute` shows "Loading..." |
| Board data loading | `BoardPage` shows "Loading..." |
| Board fetch error | `BoardPage` shows red error message |
| Auth form API error | Error message banner via Formik `status` |
| Task form API error | "Failed to save task. Please try again." via `status` |
| 401 from any API call | Force logout, redirect to `/login` |
| Duplicate email on register | "An account with this email already exists" |

## Type Definitions

Shared types in `types/index.ts` mirror the backend entities:

- `User` — id, email, firstName, lastName
- `Board` — id, title, description, tasks, timestamps
- `Task` — id, title, description, dueDate, priority, status, board reference, timestamps
- `TaskPriority` — enum matching backend values (`low`, `medium`, `high`, `highest`)
- `TaskStatus` — enum matching backend values (`todo`, `inprogress`, `completed`)
- `LoginCredentials`, `RegisterCredentials`, `AuthResponse` — API payload shapes

## Testing

### Framework

Tests use **Jest** (via Create React App), **React Testing Library**, and **@testing-library/user-event**.

### Test Utilities

- `renderWithRouter(component, options)` — wraps components with `MemoryRouter` and returns a `user` instance for simulating interactions.
- `fixtures.ts` — factory functions (`createUser`, `createTask`, `createBoard`) that produce typed test data with sensible defaults and override support.

### Test Coverage

| Area | Files | What's Tested |
|------|-------|---------------|
| Auth | `login-form.test.tsx`, `register-form.test.tsx`, `private-route.test.tsx` | Form rendering, submission, API error handling, redirect logic, loading state |
| Board | `board-page.test.tsx`, `status-column.test.tsx`, `task-card.test.tsx` | Column rendering, task sorting by priority, inline actions, modal triggers, delete confirmation |
| Hook | `use-board-tasks.test.ts` | Board fetching, error handling, create/update/delete mutations |
| UI | `confirm-dialog.test.tsx`, `modal-overlay.test.tsx` | Dialog actions, overlay close behavior (Escape, backdrop click) |
| Utils | `date.test.ts` | Date formatting with ordinal suffixes |

### API Mocking

Tests mock `services/api.ts` via Jest module mocks. The `useAuth` hook is also mocked in component tests to control auth state without needing a real provider.

### Commands

```bash
npm test              # Interactive watch mode
npm run test:e2e      # Run with jsdom environment
```

## Key Design Decisions

### Feature-based directory structure

Code is organized by domain (`auth`, `board`) rather than by technical layer (`components`, `hooks`, `services`). Each feature directory contains its components, hooks, validation, and tests. This keeps related code close together and makes it easy to understand a feature in isolation.

### Custom hook for data management

`useBoardTasks()` encapsulates all board and task state, API calls, and state updates in a single hook. Components consume the hook's return value and remain purely presentational. This separates data concerns from rendering concerns without introducing a global state library.

### Centralized API client with auth interceptors

A single Axios instance handles all HTTP communication. Auth tokens are attached automatically via request interceptors, and 401 responses trigger force-logout via a custom window event. This avoids scattering auth logic across individual API calls.

### Formik + Yup for forms

Form state, validation, submission, and error display are handled declaratively through Formik and Yup schemas. The `FormStatusReset` helper component ensures API error messages clear when users modify their input, preventing confusion from stale errors.

### No client-side routing beyond three routes

The app has exactly three routes — login, register, and the board view. This reflects the intentional simplicity of a mini Trello board. The route structure can be extended with nested routes if features like board detail pages or user settings are added.

## Maintainability Notes

- **Typed end-to-end** — TypeScript interfaces in `types/index.ts` mirror backend entities. Changes to the API contract surface as compile-time errors on the frontend.
- **Collocated tests** — each feature and component directory contains `__tests__/` alongside the source files, making it easy to find and maintain tests.
- **Minimal dependency surface** — the app uses a small set of well-established libraries (Axios, Formik, Yup, Tailwind, Lucide). There are no heavy UI frameworks or state management libraries to maintain.
- **Consistent patterns** — all forms follow the same Formik + Yup + FormStatusReset pattern. All API calls go through the centralized Axios client. All protected routes use the same `PrivateRoute` wrapper.
- **Test fixtures** — factory functions in `test-utils/fixtures.ts` produce realistic test data, reducing boilerplate and ensuring consistency across test files.
