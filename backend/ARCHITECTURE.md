# Backend Architecture

## Overview

The backend is a REST API built with **NestJS 11** and **TypeScript**, backed by **PostgreSQL** via **TypeORM**. It provides authentication (JWT), board management, and task management endpoints for the frontend SPA. The API follows NestJS conventions — modular structure, decorator-based routing, DTO validation, and dependency injection throughout.

## Folder Structure

```
src/
├── main.ts                        # Bootstrap: server, Swagger, CORS, global pipes
├── app.module.ts                  # Root module importing all feature modules
├── config/
│   ├── database.config.ts         # TypeORM/PostgreSQL configuration
│   └── jwt.config.ts              # JWT signing options (secret, expiry)
├── entities/
│   ├── user.entity.ts             # User entity
│   ├── board.entity.ts            # Board entity
│   ├── task.entity.ts             # Task entity
│   └── enums.ts                   # TaskPriority, TaskStatus enums
├── auth/
│   ├── auth.module.ts             # Auth module definition
│   ├── auth.controller.ts         # /auth endpoints
│   ├── auth.service.ts            # Auth business logic
│   ├── jwt.strategy.ts            # Passport JWT strategy
│   ├── get-user.decorator.ts      # @GetUser() param decorator
│   ├── dto/
│   │   ├── auth.dto.ts            # RegisterDto, LoginDto
│   │   └── auth-response.dto.ts   # AuthResponseDto, UserResponseDto
│   └── interfaces/
│       └── jwt-payload.interface.ts
├── boards/
│   ├── boards.module.ts
│   ├── boards.controller.ts       # /boards endpoints
│   ├── boards.service.ts          # Board business logic
│   └── dto/
│       ├── create-board.dto.ts
│       └── update-board.dto.ts
├── tasks/
│   ├── tasks.module.ts
│   ├── tasks.controller.ts        # /boards/:boardId/tasks endpoints
│   ├── tasks.service.ts           # Task business logic
│   └── dto/
│       ├── create-task.dto.ts
│       └── update-task.dto.ts
test/
├── app.e2e-spec.ts                # Full API e2e test suite
└── jest-e2e.json                  # E2E Jest configuration
scripts/
└── create-db.ts                   # Database creation utility
```

## Module Architecture

The application is composed of three feature modules plus framework-level configuration:

```
AppModule
├── ConfigModule (global)          # Environment variable access via @nestjs/config
├── TypeOrmModule (root)           # PostgreSQL connection, entity auto-discovery
├── AuthModule                     # User registration, login, JWT issuance/validation
├── BoardsModule                   # Board CRUD, user-scoped queries
└── TasksModule                    # Task CRUD, status-driven board reassignment
```

Each module encapsulates its own controller, service, and DTOs. Cross-module communication is handled through NestJS exports — `AuthModule` exports `AuthService`, `BoardsModule` exports `BoardsService`, and `TasksModule` imports `BoardsModule` to access board resolution logic.

## Entities and Relationships

### User

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key, auto-generated |
| email | string | Unique |
| password | string | bcrypt hash, excluded from serialization via `@Exclude()` |
| firstName | string | |
| lastName | string | |
| createdAt | timestamp | Auto-set |
| updatedAt | timestamp | Auto-updated |

**Relations:** `User` → one-to-many → `Board`

### Board

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key, auto-generated |
| title | string | |
| description | string | Nullable |
| priority | TaskPriority enum | Default `MEDIUM` |
| createdAt | timestamp | Auto-set |
| updatedAt | timestamp | Auto-updated |

**Relations:** `Board` → many-to-one → `User` (cascade delete), `Board` → one-to-many → `Task`

### Task

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key, auto-generated |
| title | string | |
| description | string | Nullable |
| dueDate | timestamp | Nullable |
| priority | TaskPriority enum | Default `MEDIUM` |
| status | TaskStatus enum | Default `TODO` |
| createdAt | timestamp | Auto-set |
| updatedAt | timestamp | Auto-updated |

**Relations:** `Task` → many-to-one → `Board` (cascade delete)

### Enums

```
TaskPriority: low | medium | high | highest
TaskStatus:   todo | inprogress | completed
```

## API Endpoints

### Authentication (`/auth`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | No | Create account, generate default boards, return JWT |
| POST | `/auth/login` | No | Authenticate and return JWT |
| GET | `/auth/me` | JWT | Return current user profile |

### Boards (`/boards`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/boards` | JWT | Create a new board |
| GET | `/boards` | JWT | List all boards with their tasks |
| GET | `/boards/:id` | JWT | Get a single board |
| PUT | `/boards/:id` | JWT | Update a board |
| DELETE | `/boards/:id` | JWT | Delete a board |

### Tasks (`/boards/:boardId/tasks`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/boards/:boardId/tasks` | JWT | Create a task (placed in Todo board) |
| GET | `/boards/:boardId/tasks` | JWT | List tasks for a board |
| GET | `/boards/:boardId/tasks/:id` | JWT | Get a single task |
| PUT | `/boards/:boardId/tasks/:id` | JWT | Update a task (status change triggers board move) |
| DELETE | `/boards/:boardId/tasks/:id` | JWT | Delete a task |

## Authentication Flow

1. **Registration** — `AuthService.register()` checks for duplicate emails (`ConflictException` on collision), hashes the password with bcrypt (10 salt rounds), saves the user, then creates three default boards — "Todo", "In Progress", "Completed" — via the Board repository. Finally, it signs a JWT containing `{ userId }` and returns it alongside the user profile.

2. **Login** — `AuthService.login()` looks up the user by email, compares the plaintext password against the stored hash. On mismatch, throws `UnauthorizedException`. On success, signs and returns a JWT.

3. **JWT strategy** — `JwtStrategy` (Passport) extracts the token from the `Authorization: Bearer <token>` header, verifies the signature against `JWT_SECRET`, and loads the full `User` entity from the database using `payload.userId`. If the user does not exist, it throws `UnauthorizedException`. The resolved user object is attached to `request.user`.

4. **Route protection** — protected endpoints use `@UseGuards(AuthGuard('jwt'))` at the controller level. The `@GetUser()` parameter decorator extracts the authenticated user from the request object.

5. **Token configuration** — JWT secret and expiration are defined in `config/jwt.config.ts`. The signing secret falls back to a default if `JWT_SECRET` is not set (development convenience only).

## Request Lifecycle

A typical authenticated request flows through these layers:

```
Client Request
  → CORS check (origin must match CLIENT_URL)
  → Global ValidationPipe (whitelist + transform)
  → AuthGuard('jwt') → JwtStrategy.validate()
  → Controller method (route handler)
  → Service method (business logic)
  → TypeORM Repository (database query)
  → Response serialization
  → Client Response
```

### Validation

- A global `ValidationPipe` is registered in `main.ts` with `whitelist: true` (strips unknown properties) and `transform: true` (coerces types).
- DTOs use `class-validator` decorators: `@IsEmail()`, `@IsString()`, `@MinLength()`, `@IsOptional()`, `@IsEnum()`, `@IsDateString()`.
- Invalid payloads return a `400 Bad Request` with an array of human-readable constraint violation messages.

### Error Handling

The backend relies on NestJS built-in exception handling — no custom exception filters are registered. Specific exceptions used:

| Exception | HTTP Status | Where |
|-----------|-------------|-------|
| `ConflictException` | 409 | Duplicate email on registration |
| `UnauthorizedException` | 401 | Invalid credentials, missing/invalid JWT |
| `NotFoundException` | 404 | Board or task not found |
| `BadRequestException` | 400 | Validation pipe failures |

All exceptions are automatically serialized to `{ statusCode, message, error }` by the NestJS default exception filter.

## Key Design Decisions

### Status-driven board assignment

Tasks are not freely assignable to arbitrary boards. When a task's `status` field is updated, `TasksService.updateTask()` resolves the matching board by title:

- `todo` → board titled "Todo"
- `inprogress` → board titled "In Progress"
- `completed` → board titled "Completed"

This couples `TaskStatus` values to board titles but provides a clean, predictable column-based workflow — similar to a Kanban board where columns map to statuses.

### Default boards on registration

`AuthService.register()` creates the three canonical boards immediately after saving the user. This ensures the board view is functional from the first login without requiring manual setup.

### Task creation always targets Todo

Regardless of the `boardId` in the URL, `TasksService.createTask()` always places new tasks in the user's "Todo" board. This enforces a consistent entry point for all tasks.

### User-scoped data access

All board and task queries filter by the authenticated user. Boards use `where: { user: { id: user.id } }` and tasks are accessed through their parent board's ownership check. There is no admin role or cross-user data access.

### Password exclusion

The `User` entity uses `@Exclude()` from `class-transformer` on the `password` field. Response DTOs (`UserResponseDto`) explicitly define the shape returned to clients, preventing accidental password leakage.

## Swagger Documentation

Swagger UI is available at `/api/docs` when the server is running. Configuration:

- **Title:** Trello Mini App API
- **Bearer auth:** JWT token input with `persistAuthorization: true` (token survives page refresh)
- **Tags:** Authentication, Boards, Tasks

All endpoints, DTOs, and response types are documented via Swagger decorators on controllers and DTOs.

## Database Configuration

- **Engine:** PostgreSQL
- **ORM:** TypeORM with auto-discovery of `*.entity.ts` files
- **Synchronize:** enabled when `NODE_ENV !== 'production'` (auto-creates/updates schema from entities)
- **Script:** `npm run db:create` runs `scripts/create-db.ts` to create the database if it does not exist

For production, `synchronize` should remain off and proper TypeORM migrations should be used instead.

## Testing

### Unit Tests

Each service and the auth controller/strategy have dedicated spec files:

| File | Scope |
|------|-------|
| `auth.service.spec.ts` | Registration (hashing, default boards, JWT, conflicts), login (credentials, errors) |
| `auth.controller.spec.ts` | Endpoint routing, response shape, password exclusion |
| `jwt.strategy.spec.ts` | Token validation, user not found handling |
| `boards.service.spec.ts` | Board CRUD operations, user-scoped queries, not-found errors |
| `tasks.service.spec.ts` | Task creation (Todo targeting), status-driven board moves, CRUD, errors |

Tests mock TypeORM repositories and dependent services using NestJS `@nestjs/testing` utilities.

### E2E Tests

`test/app.e2e-spec.ts` covers the full HTTP lifecycle using Supertest:

- **Auth:** register, duplicate email (409), login, invalid credentials (401), `/auth/me` with and without token
- **Boards:** list defaults, create, get by ID, update, delete
- **Tasks:** create, list, get by ID, update, delete
- **Validation:** malformed register body (400), unauthenticated requests (401), missing resources (404)

### Commands

```bash
npm test              # Unit tests
npm run test:watch    # Watch mode
npm run test:cov      # Coverage report
npm run test:e2e      # E2E tests (requires PostgreSQL)
```

## Scalability and Maintainability

- **Modular architecture** — each domain (auth, boards, tasks) is an independent NestJS module with its own controller, service, and DTOs. Adding a new feature (e.g., labels, comments) means adding a new module without touching existing ones.
- **DTO-based validation** — input shapes are enforced at the boundary via `class-validator`, keeping service logic clean and predictable.
- **Repository pattern** — TypeORM repositories are injected via `@InjectRepository()`, making data access testable and swappable.
- **Environment-driven config** — all sensitive and environment-specific values come from `.env` via `@nestjs/config`, with sensible defaults for development.
- **Strict TypeScript** — `strictNullChecks`, `noImplicitAny`, and `strictBindCallApply` are enabled, catching type errors at compile time.
