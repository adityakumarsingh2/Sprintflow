# REST API Documentation: SprintFlow

**Base URL:** `/api/v1`  
**Content-Type:** `application/json`  
**Authentication:** Bearer JWT in `Authorization: Bearer <token>` header.

---

## Standard Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {},
  "meta": { "page": 1, "limit": 20, "total": 45 }
}
```
*(Note: `meta` is included only on paginated endpoints.)*

### Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

---

## 1. Health Check

### `GET /health`
- **Auth:** Public
- **Purpose:** Verify API and database readiness.
- **200 OK:** `{ "success": true, "message": "SprintFlow API is healthy", "data": { "status": "ok", "timestamp": "..." } }`

---

## 2. Authentication (`/auth`)

### `POST /auth/register`
- **Auth:** Public
- **Validation (Zod):** `name` (string, 2–50), `email` (valid email), `password` (string, min 6).
- **Success (`201 Created`):** Returns `{ token, user: { _id, name, email, jobTitle, bio, avatar, createdAt } }`.
- **Errors:** `400 Bad Request` (validation), `409 Conflict` (email already exists).

### `POST /auth/login`
- **Auth:** Public
- **Validation (Zod):** `email` (valid email), `password` (non-empty string).
- **Success (`200 OK`):** Returns `{ token, user }`.
- **Errors:** `400 Bad Request` (validation), `401 Unauthorized` (invalid email or password).

### `POST /auth/logout`
- **Auth:** Protected (`Bearer JWT`)
- **Purpose:** Confirms logout (client discards stateless JWT).
- **Success (`200 OK`):** `{ "success": true, "message": "Logged out successfully" }`

### `GET /auth/me`
- **Auth:** Protected
- **Purpose:** Get currently authenticated user's profile.
- **Success (`200 OK`):** Returns `{ user }`.
- **Errors:** `401 Unauthorized` (missing/invalid/expired token).

---

## 3. Users (`/users`)

### `PATCH /users/profile`
- **Auth:** Protected
- **Body:** `{ name?, jobTitle?, bio?, avatar? }` (Zod validated).
- **Success (`200 OK`):** Returns updated `{ user }`.
- **Errors:** `400 Bad Request`, `401 Unauthorized`.

### `GET /users/search?q=<query>`
- **Auth:** Protected
- **Purpose:** Search registered users by `name` or `email` (limit 10) to add as project members.
- **Success (`200 OK`):** Returns array of `{ _id, name, email, avatar }`.

---

## 4. Dashboard (`/dashboard`)

### `GET /dashboard/stats`
- **Auth:** Protected
- **Purpose:** Compute real-time statistics from MongoDB across all projects owned by or shared with `req.user`.
- **Success (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "totalProjects": 4,
    "totalTasks": 22,
    "completedTasks": 10,
    "pendingTasks": 7,
    "inProgressTasks": 5,
    "overdueTasks": 2,
    "completionRate": 45,
    "tasksByPriority": { "Low": 5, "Medium": 11, "High": 6 },
    "recentProjects": [],
    "recentActivities": []
  }
}
```

---

## 5. Projects (`/projects`)

### `GET /projects`
- **Auth:** Protected
- **Query Params:** `?status=Active|Completed|Archived` (optional), `?search=` (optional).
- **Authorization:** Returns only projects where `owner === req.user.id` OR `req.user.id in members`.
- **Success (`200 OK`):** Array of projects enriched with `taskCount`, `completedTaskCount`, and `progress` (0–100).

### `POST /projects`
- **Auth:** Protected
- **Body:** `{ name (required, 2–100), description?, deadline?, status? }`.
- **Success (`201 Created`):** Created project; logs `PROJECT_CREATED`.
- **Errors:** `400 Bad Request`.

### `GET /projects/:id`
- **Auth:** Protected (Project Owner or Member)
- **Success (`200 OK`):** Project details with populated `owner`, `members`, and computed `taskCount` / `progress`.
- **Errors:** `400 Bad Request` (invalid ObjectId), `403 Forbidden`, `404 Not Found`.

### `PATCH /projects/:id`
- **Auth:** Protected (**Project Owner Only**)
- **Body:** `{ name?, description?, deadline?, status? }`.
- **Success (`200 OK`):** Updated project; logs `PROJECT_UPDATED`.
- **Errors:** `400`, `403 Forbidden`, `404 Not Found`.

### `DELETE /projects/:id`
- **Auth:** Protected (**Project Owner Only**)
- **Purpose:** Deletes project and cascades deletion to its tasks, task comments, and activities.
- **Success (`200 OK`):** `{ "success": true, "message": "Project deleted" }`.
- **Errors:** `403 Forbidden`, `404 Not Found`.

### `POST /projects/:id/members`
- **Auth:** Protected (**Project Owner Only**)
- **Body:** `{ email }` or `{ userId }`.
- **Success (`200 OK`):** Updated project with populated `members`; logs `MEMBER_ADDED`.
- **Errors:** `400 Bad Request` (user already member/owner), `403 Forbidden`, `404 Not Found` (project or user not found).

### `DELETE /projects/:id/members/:userId`
- **Auth:** Protected (**Project Owner Only**)
- **Purpose:** Removes member and unassigns their tasks in this project; logs `MEMBER_REMOVED`.
- **Success (`200 OK`):** Updated project.
- **Errors:** `403 Forbidden`, `404 Not Found`.

---

## 6. Tasks (`/tasks`)

### `GET /tasks`
- **Auth:** Protected
- **Query Params:** `?projectId=&status=&priority=&search=&sortBy=dueDate|priority|createdAt&order=asc|desc&page=1&limit=20`
- **Authorization:** Scoped to projects where `req.user` is owner or member. If `projectId` is provided, verifies access to that project.
- **Success (`200 OK`):** Paginated list of tasks with populated `project (name)`, `assignedTo (name, email)`, `createdBy (name)`.

### `POST /tasks`
- **Auth:** Protected (Project Owner or Member)
- **Body:** `{ title (required), description?, project (required), assignedTo?, status?, priority?, dueDate? }`.
- **Validation:** `assignedTo` (if provided) must be project owner or member.
- **Success (`201 Created`):** Created task; logs `TASK_CREATED`.
- **Errors:** `400 Bad Request`, `403 Forbidden`, `404 Not Found` (project not found).

### `GET /tasks/:id`
- **Auth:** Protected (Project Owner or Member)
- **Success (`200 OK`):** Single task with populated references.
- **Errors:** `400`, `403 Forbidden`, `404 Not Found`.

### `PATCH /tasks/:id`
- **Auth:** Protected (Project Owner or Member)
- **Body:** `{ title?, description?, assignedTo?, status?, priority?, dueDate? }`.
- **Success (`200 OK`):** Updated task; logs `TASK_STATUS_CHANGED` (if status changed) or `TASK_UPDATED`.
- **Errors:** `400`, `403 Forbidden`, `404 Not Found`.

### `PATCH /tasks/:id/status`
- **Auth:** Protected (Project Owner or Member)
- **Body:** `{ status: "Todo" | "In Progress" | "Done" }`.
- **Purpose:** Lightweight endpoint dedicated to Kanban drag-and-drop updates.
- **Success (`200 OK`):** Updated task; logs `TASK_STATUS_CHANGED`.
- **Errors:** `400`, `403 Forbidden`, `404 Not Found`.

### `DELETE /tasks/:id`
- **Auth:** Protected (Project Owner or Member)
- **Purpose:** Deletes task and its comments; logs `TASK_DELETED`.
- **Success (`200 OK`):** `{ "success": true, "message": "Task deleted" }`.

---

## 7. Comments (`/tasks/:taskId/comments` & `/comments`)

### `GET /tasks/:taskId/comments`
- **Auth:** Protected (Project Owner or Member)
- **Success (`200 OK`):** Chronological array of comments with populated `author (name, email, avatar)`.

### `POST /tasks/:taskId/comments`
- **Auth:** Protected (Project Owner or Member)
- **Body:** `{ content (required, 1–1000 chars) }`.
- **Success (`201 Created`):** Created comment with populated `author`; logs `COMMENT_ADDED`.

### `DELETE /comments/:id`
- **Auth:** Protected (**Comment Author or Project Owner**)
- **Success (`200 OK`):** `{ "success": true, "message": "Comment deleted" }`.
- **Errors:** `403 Forbidden`, `404 Not Found`.

---

## 8. Activities (`/activities`)

### `GET /projects/:projectId/activities`
- **Auth:** Protected (Project Owner or Member)
- **Query Params:** `?limit=20`
- **Success (`200 OK`):** Newest-first activity entries for the project with populated `user (name)` and `relatedTask (title)`.

### `GET /activities`
- **Auth:** Protected
- **Query Params:** `?limit=10`
- **Success (`200 OK`):** Newest-first activity entries across all projects accessible to `req.user`.
