# System Architecture: SprintFlow

## 1. High-Level Architecture

SprintFlow follows a decoupled **Client–Server REST Architecture**:

```mermaid
flowchart LR
    Client["React SPA (Vite + Tailwind + shadcn/ui)\nHosted on Vercel"]
    API["Express.js REST API (Node.js)\nHosted on Render"]
    DB["MongoDB Atlas (Mongoose ODM)"]

    Client -- "HTTPS + JSON\nAuthorization: Bearer JWT" --> API
    API -- "Mongoose Queries / Aggregations" --> DB
```

---

## 2. Frontend Architecture

- **Framework:** React (Vite) + JavaScript + Tailwind CSS + shadcn/ui.
- **State Management:**
  - **Global Auth State (`AuthContext`):** Holds `user`, `token`, `isAuthenticated`, `isLoading`, `login()`, `register()`, `logout()`, and `updateProfile()`.
  - **Local Component State & Custom Hooks:** Feature-specific state (e.g., `useProjects`, `useTasks`, `useDashboard`) encapsulates API calls, loading skeletons, and error states.
- **API Communication Layer (`src/services/`):**
  - Centralized `apiClient` (Axios instance) configured with `VITE_API_BASE_URL`.
  - **Request Interceptor:** Automatically attaches `Authorization: Bearer <token>` from `localStorage`.
  - **Response Interceptor:** Normalizes error messages and triggers automatic logout + redirect to `/login` on `401 Unauthorized` responses (excluding `/auth/login` and `/auth/register`).
- **Routing (`src/App.jsx`):**
  - Public routes: `/login`, `/register` (redirect to `/dashboard` if already authenticated).
  - Protected routes wrapped in `<ProtectedRoute />` and `<AppLayout />`: `/dashboard`, `/projects`, `/projects/:id`, `/tasks`, `/kanban`, `/profile`.

---

## 3. Backend Architecture

The Express backend follows a strict **Layered Separation of Concerns**:

```text
Request → Express Middleware (Helmet, CORS, Rate Limit, JSON Parser)
        → Route (/api/v1/...)
        → Auth Middleware (protect: verify JWT, attach req.user)
        → Validation Middleware (Zod schema validation)
        → Controller (parse req, call service, send HTTP response)
        → Service (business logic, ownership/authorization checks, activity logging)
        → Model (Mongoose schema & MongoDB queries)
        → Centralized Error Middleware (errorHandler)
```

### Layer Responsibilities
- **Routes (`src/routes/`):** Map HTTP verbs & URLs to middleware and controllers. No business logic.
- **Middleware (`src/middleware/`):**
  - `auth.middleware.js`: Verifies JWT (`jsonwebtoken`), loads user, attaches `req.user`.
  - `validate.middleware.js`: Validates `req.body`, `req.query`, `req.params` using Zod schemas.
  - `error.middleware.js`: Catches all forwarded errors (`next(err)`) and formats consistent JSON responses (handling Mongoose `CastError`, `ValidationError`, duplicate key `11000`, `JsonWebTokenError`, `TokenExpiredError`, and custom `AppError`).
- **Controllers (`src/controllers/`):** Thin HTTP adapters wrapped in `asyncHandler` to avoid repetitive `try/catch` blocks.
- **Services (`src/services/`):** Core business logic, authorization checks (`verifyProjectAccess`, `verifyProjectOwner`), cascade deletions, and `activityService.logActivity(...)`.
- **Models (`src/models/`):** Mongoose schemas, virtuals, indexes, and password hashing pre-save hooks.

---

## 4. Authentication & Authorization Flow

### Authentication (JWT Bearer Strategy)
1. User registers or logs in; backend hashes/verifies password with `bcryptjs` (10 salt rounds).
2. Backend signs a JWT (`{ id: user._id }`, `expiresIn: '7d'`) using `JWT_SECRET`.
3. Frontend stores the token in `localStorage` and sends `Authorization: Bearer <token>` on subsequent API calls.
4. **Why Bearer Header over Cookies?** Frontend (Vercel) and Backend (Render) are hosted on separate domains. Cross-origin `HttpOnly` cookies are frequently blocked by modern browser privacy defaults (`SameSite=None` / ITP). Bearer JWTs in headers avoid cross-domain cookie issues while remaining stateless and RESTful.

### Resource-Level Authorization
- Every protected route runs `protect` first (`401` if unauthenticated).
- Project & Task services enforce **ownership/membership checks** in the backend so crafted API requests cannot bypass frontend UI restrictions:
  - **Read/Create/Update Tasks & Comments:** User must be `project.owner` OR in `project.members`.
  - **Edit/Delete Project & Manage Members:** User must be `project.owner` (`403 Forbidden` otherwise).
  - **Delete Comment:** User must be `comment.author` OR `project.owner`.

---

## 5. Error-Handling Strategy

1. Custom `AppError(message, statusCode)` class for predictable operational errors (`400`, `401`, `403`, `404`, `409`).
2. `asyncHandler` wrapper forwards any rejected promise in async controllers directly to `errorHandler`.
3. `errorHandler` maps:
   - Mongoose `CastError` (invalid ObjectId) → `400 Bad Request`
   - Mongoose `11000` (duplicate email) → `409 Conflict`
   - Zod `ZodError` → `400 Bad Request` with field-level `errors[]`
   - JWT errors → `401 Unauthorized`
   - Unknown errors → `500 Internal Server Error` (stack trace logged in development only, hidden in production).
