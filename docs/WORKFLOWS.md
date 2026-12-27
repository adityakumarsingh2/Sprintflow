# Application Workflows: SprintFlow

This document outlines the core user journeys and system interactions across SprintFlow.

---

## 1. User Registration & Login Workflow

```mermaid
flowchart TD
    A["User visits /login or /register"] --> B{"Already has valid JWT?"}
    B -- Yes --> C["Redirect to /dashboard"]
    B -- No --> D["User submits form (Zod validated)"]
    D --> E["POST /api/v1/auth/register or /login"]
    E --> F{"Backend validation & credentials OK?"}
    F -- No --> G["Return 400 / 401 / 409 error"]
    G --> H["Display inline/toast error message"]
    F -- Yes --> I["Return 200/201 with JWT + user object"]
    I --> J["Store JWT in localStorage & update AuthContext"]
    J --> C
```

**Step-by-step:**
1. User navigates to `/register` or `/login`.
2. React Hook Form + Zod validates inputs client-side before sending the request.
3. On `POST /api/v1/auth/register`, the backend checks for duplicate email, hashes the password with bcrypt, creates the `User` document, and signs a JWT.
4. On `POST /api/v1/auth/login`, the backend verifies the password hash and returns a signed JWT.
5. Frontend stores the token in `localStorage`, sets `AuthContext.user`, and navigates to `/dashboard`.

---

## 2. Dashboard Navigation & Analytics Workflow

1. Authenticated user lands on `/dashboard`.
2. Frontend `ProtectedRoute` confirms `AuthContext` has an authenticated user.
3. Dashboard calls `GET /api/v1/dashboard/stats`.
4. Backend queries all projects where `owner === req.user.id` OR `req.user.id in members`, then aggregates:
   - `totalProjects`, `totalTasks`, `completedTasks` (`Done`), `pendingTasks` (`Todo`), `inProgressTasks` (`In Progress`), `overdueTasks` (`dueDate < now && status !== 'Done'`), `completionRate`, `recentProjects` (top 5), `recentActivities` (top 10).
5. Dashboard renders KPI cards, completion progress bar, recent projects list (clickable to `/projects/:id`), and recent activity feed.
6. Sidebar navigation lets the user switch between **Dashboard** (`/dashboard`), **Projects** (`/projects`), **Tasks** (`/tasks`), **Kanban Board** (`/kanban`), and **Profile** (`/profile`).

---

## 3. Project Creation & Management Workflow

```mermaid
flowchart TD
    A["User clicks '+ New Project' on /projects"] --> B["Fill modal form (name, description, deadline, status)"]
    B --> C["POST /api/v1/projects"]
    C --> D["Backend sets owner = req.user.id & creates Project"]
    D --> E["Backend logs PROJECT_CREATED activity"]
    E --> F["UI refreshes project list & shows success toast"]
    F --> G["User opens /projects/:id"]
    G --> H{"Is user the Project Owner?"}
    H -- Yes --> I["Can Edit, Delete, and Add/Remove Members"]
    H -- No (Member) --> J["Can view project, manage tasks, and comment"]
```

**Cascade Delete Flow:**
1. Owner clicks **Delete Project** on `/projects/:id` or `/projects`.
2. Confirmation dialog requires explicit confirmation.
3. `DELETE /api/v1/projects/:id` verifies `project.owner === req.user.id`.
4. Backend deletes all `Comment` documents belonging to the project's tasks, all `Task` documents in the project, all `Activity` documents for the project, and finally the `Project` document.

---

## 4. Task Creation, Filtering & Status Update Workflow

1. User navigates to `/tasks` or `/projects/:id` and clicks **+ New Task**.
2. User enters `title`, `description`, `project`, `priority` (`Low`/`Medium`/`High`), `status` (`Todo`/`In Progress`/`Done`), `dueDate`, and optional `assignedTo`.
3. `POST /api/v1/tasks` validates project access and verifies `assignedTo` (if set) is the project owner or a member.
4. Backend saves the `Task`, logs `TASK_CREATED` in `activities`, and returns `201 Created`.
5. On `/tasks`, users can:
   - **Search** by keyword (`?search=...`)
   - **Filter** by `status`, `priority`, and `projectId`
   - **Sort** by `dueDate`, `priority`, or `createdAt`
6. Changing a task's status from the task list or detail drawer calls `PATCH /api/v1/tasks/:id/status` and logs `TASK_STATUS_CHANGED`.

---

## 5. Kanban Board Drag-and-Drop Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant K as KanbanBoard UI
    participant API as Express API
    participant DB as MongoDB Atlas

    U->>K: Drag Task Card from "Todo" to "In Progress"
    K->>K: Optimistically move card to "In Progress" column
    K->>API: PATCH /api/v1/tasks/:id/status { status: "In Progress" }
    API->>DB: Verify project access & update Task.status
    alt Update Succeeds
        API->>DB: Insert Activity (TASK_STATUS_CHANGED)
        API-->>K: 200 OK (updated task)
        K-->>U: Keep card in "In Progress" + subtle feedback
    else Update Fails (Network / 403 / 500)
        API-->>K: Error Response
        K->>K: Rollback card to "Todo" column
        K-->>U: Show error toast notification
    end
```

---

## 6. Comments & Activity History Workflow

1. User clicks any task card (on Kanban or Task List) to open the **Task Detail Drawer/Modal**.
2. Drawer fetches `GET /api/v1/tasks/:taskId/comments`.
3. User types a comment and clicks **Post Comment** → `POST /api/v1/tasks/:taskId/comments`.
4. Backend verifies user has access to `task.project`, saves the `Comment`, logs `COMMENT_ADDED` in `activities`, and returns the populated comment with `author` name and `createdAt`.
5. Project-level activities are viewed on `/projects/:id` (`GET /api/v1/projects/:projectId/activities`) and aggregated on `/dashboard` (`GET /api/v1/activities`).
