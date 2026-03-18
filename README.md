# Task Flow — Mini Trello Application

A full-stack task management application inspired by Trello, built as a single-page app with a NestJS backend and a React frontend. Users can register, log in, and manage tasks across three status columns — Todo, In Progress, and Completed — with drag-free status transitions, priority levels, and due dates.

## Features

- **User authentication** — registration and login with JWT-based sessions
- **Default boards** — three boards (Todo, In Progress, Completed) created automatically on signup
- **Task CRUD** — create, read, update, and delete tasks within boards
- **Status transitions** — changing a task's status moves it to the matching board automatically
- **Priority levels** — Low, Medium, High, Highest per task
- **Due dates** — optional due date tracking for tasks
- **Swagger API docs** — interactive API documentation at `/api/docs`
- **Responsive UI** — clean Tailwind CSS interface with modal forms and confirmation dialogs
- **Comprehensive tests** — unit and e2e tests on the backend, component and hook tests on the frontend

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | NestJS 11, TypeScript, TypeORM, PostgreSQL |
| Auth | Passport JWT, bcrypt |
| Validation | class-validator, class-transformer |
| API Docs | Swagger (via @nestjs/swagger) |
| Frontend | React 19, TypeScript, React Router 7 |
| Styling | Tailwind CSS 3, Lucide React icons |
| Forms | Formik, Yup |
| HTTP | Axios |
| Testing | Jest, Supertest, React Testing Library |

## Repository Structure

```
trello-app-main/
├── backend/                   # NestJS REST API
│   ├── src/
│   │   ├── auth/              # Authentication module (login, register, JWT)
│   │   ├── boards/            # Boards module (CRUD, user-scoped)
│   │   ├── tasks/             # Tasks module (CRUD, status-driven board moves)
│   │   ├── entities/          # TypeORM entities (User, Board, Task) and enums
│   │   ├── config/            # Database and JWT configuration
│   │   ├── app.module.ts      # Root module
│   │   └── main.ts            # Bootstrap, Swagger, CORS, validation pipe
│   ├── test/                  # E2E tests
│   └── scripts/               # DB creation script
├── frontend/                  # React SPA
│   ├── src/
│   │   ├── features/auth/     # Login, register, auth context, private route
│   │   ├── features/board/    # Board page, columns, task cards, task form
│   │   ├── components/ui/     # Shared UI components (modals, dialogs, form fields)
│   │   ├── layouts/           # App layout with header and sign-out
│   │   ├── services/          # Axios API client and endpoint wrappers
│   │   ├── types/             # Shared TypeScript interfaces and enums
│   │   ├── utils/             # Constants and date formatting helpers
│   │   └── test-utils/        # Test render helpers and fixtures
│   └── public/                # Static assets
└── .gitignore
```

## Getting Started

### Prerequisites

- **Node.js** — v18 or higher
- **npm** — v9 or higher
- **PostgreSQL** — v14 or higher, running locally or accessible remotely

### First Run

If you are opening this repository for the first time, follow these steps in order:

```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Set up backend environment
cp .env.example .env
# Edit .env with your PostgreSQL credentials and desired settings

# 3. Create the database
npm run db:create

# 4. Start the backend (runs on port from .env, default 4000)
npm run start:dev

# 5. In a new terminal — install frontend dependencies
cd frontend
npm install

# 6. Set up frontend environment
cp .env.example .env
# Ensure REACT_APP_SERVER_URL matches your backend URL

# 7. Start the frontend (runs on port 3000)
npm start
```

The backend must be running before the frontend can function. The frontend expects the API at the URL configured in `REACT_APP_SERVER_URL`.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server listen port | `4000` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USERNAME` | Database user | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `DB_NAME` | Database name | `trello-mini-app` |
| `CLIENT_URL` | Allowed CORS origin (frontend URL) | `http://localhost:3000` |
| `JWT_SECRET` | Secret key for signing JWT tokens | — |
| `NODE_ENV` | Environment flag; disables DB sync in `production` | — |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_SERVER_URL` | Backend API base URL | `http://localhost:4000` |

## Running the Backend

```bash
cd backend

npm run start:dev     # Development mode with hot reload
npm run start         # Standard start
npm run start:prod    # Production mode (requires npm run build first)
npm run build         # Compile to dist/
```

Once running, Swagger API documentation is available at:

```
http://localhost:4000/api/docs
```

The Swagger UI supports JWT authentication — use the "Authorize" button to paste a Bearer token and test endpoints interactively.

## Running the Frontend

```bash
cd frontend

npm start             # Development server on port 3000
npm run build         # Production build to build/
```

## Running Tests

### Backend

```bash
cd backend

npm test              # Run unit tests
npm run test:watch    # Run tests in watch mode
npm run test:cov      # Run tests with coverage report
npm run test:e2e      # Run end-to-end tests (requires running PostgreSQL)
```

Unit tests cover auth service/controller, JWT strategy, boards service, and tasks service. E2E tests cover the full request lifecycle — registration, login, board CRUD, task CRUD, validation errors, and authorization checks.

### Frontend

```bash
cd frontend

npm test              # Run component and hook tests in watch mode
```

Tests cover auth forms, private route guard, board page rendering, status columns, task cards, the `useBoardTasks` hook, shared UI components (modals, dialogs), and date utility functions.

## Application Flow Overview

1. **Registration** — user signs up with name, email, and password. The backend hashes the password, creates the user, and automatically generates three default boards: Todo, In Progress, and Completed. A JWT token is returned.

2. **Login** — user authenticates with email and password. On success, a JWT token and user profile are returned. The frontend stores the token in `localStorage` and attaches it to all subsequent API requests.

3. **Board view** — the main page displays three columns representing the default boards. Each column shows its tasks sorted by priority (Highest → Low).

4. **Task creation** — new tasks are always created in the Todo board, regardless of which column the user is viewing. The form accepts a title, optional description, priority, and optional due date.

5. **Task updates** — editing a task's status automatically moves it to the corresponding board on the backend. For example, changing status from `todo` to `completed` reassigns the task to the Completed board.

6. **Auth guard** — protected routes check for a valid token on mount via `GET /auth/me`. If the token is missing or expired, the user is redirected to the login page. A 401 response from any API call triggers an automatic logout.

## Architecture Documentation

Detailed architecture documentation is available for each part of the application:

- **[Backend Architecture](backend/ARCHITECTURE.md)** — NestJS module structure, entity relationships, auth flow, request lifecycle, and design decisions
- **[Frontend Architecture](frontend/ARCHITECTURE.md)** — React component tree, feature-based organization, state management, API integration, and form handling

## Notes

- **Database synchronization** — TypeORM `synchronize` is enabled in development for convenience. It is automatically disabled when `NODE_ENV=production`. For production deployments, use proper migrations.
- **Default boards** — the three boards (Todo, In Progress, Completed) are tightly coupled to the `TaskStatus` enum. The backend uses board titles to resolve status-to-board mapping during task updates.
- **No Docker setup** — the project runs directly on Node.js and expects a local or remote PostgreSQL instance. Adding Docker Compose for the database is a straightforward improvement.
- **Single-board view** — the frontend currently shows one unified board view with three status columns. Multi-board support with custom board names is a natural extension.
