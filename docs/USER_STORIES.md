# User Stories & Acceptance Criteria: SprintFlow

This document defines the user stories and testable acceptance criteria mapped to the SprintFlow PRD.

---

## Epic 1: Authentication & User Profile

### US-1.1: User Registration
**As a** new user,  
**I want to** register an account with my name, email, and password,  
**So that** I can access my personal SprintFlow workspace.

**Acceptance Criteria:**
- Registration form validates `name` (min 2 chars), `email` (valid format), and `password` (min 6 chars).
- Duplicate email registration returns `409 Conflict` with a clear error message ("Email is already registered").
- Password is hashed with bcrypt before saving to MongoDB.
- On success, user receives a JWT and is redirected to `/dashboard`.

### US-1.2: User Login & Session Persistence
**As a** registered user,  
**I want to** log in with my email and password,  
**So that** I can resume managing my projects and tasks.

**Acceptance Criteria:**
- Invalid email or password returns `401 Unauthorized` with a generic message ("Invalid email or password").
- Valid credentials return `200 OK` with JWT and user profile (excluding `password`).
- Refreshing the browser keeps the user authenticated by verifying the stored token via `GET /api/v1/auth/me`.

### US-1.3: Logout & Protected Routes
**As an** authenticated user,  
**I want to** log out of my account,  
**So that** my workspace cannot be accessed on a shared device.

**Acceptance Criteria:**
- Clicking "Logout" clears the JWT from `localStorage` and resets `AuthContext`.
- Navigating to `/dashboard`, `/projects`, `/tasks`, or `/kanban` while unauthenticated redirects to `/login`.

### US-1.4: User Profile Management
**As an** authenticated user,  
**I want to** view and update my profile details (`name`, `jobTitle`, `bio`),  
**So that** teammates can identify me on projects and comments.

**Acceptance Criteria:**
- Profile page displays current user name, email (read-only), job title, and bio.
- Submitting valid updates persists changes to MongoDB and updates the UI header/sidebar immediately.

---

## Epic 2: Dashboard & Analytics

### US-2.1: Workspace Overview Metrics
**As a** user,  
**I want to** see real-time summary cards for my projects and tasks on the Dashboard,  
**So that** I immediately know my workload and overdue items.

**Acceptance Criteria:**
- Dashboard displays: Total Projects, Total Tasks, Completed (`Done`), Pending (`Todo`), In Progress (`In Progress`), and Overdue Tasks.
- Completion percentage bar accurately reflects `(completedTasks / totalTasks) * 100` (0% if 0 tasks).
- All numbers are calculated from live MongoDB queries scoped to projects the user owns or is a member of.

### US-2.2: Recent Projects & Activity Feed
**As a** user,  
**I want to** see my recently updated projects and latest team activities on the Dashboard,  
**So that** I can jump straight into active work.

**Acceptance Criteria:**
- Recent Projects list shows up to 5 recent projects with status badge, deadline, and completion progress bar.
- Recent Activities list shows up to 10 recent actions with user name, action description, project name, and relative timestamp.

---

## Epic 3: Project Management

### US-3.1: Create Project
**As a** user,  
**I want to** create a new project with a name, description, and optional deadline,  
**So that** I can organize related tasks together.

**Acceptance Criteria:**
- Project creation modal/form requires `name` (2–100 chars).
- Authenticated user is automatically set as `owner`.
- Creating a project logs a `PROJECT_CREATED` activity record.

### US-3.2: View & Edit Project Details
**As a** project owner,  
**I want to** view project details and update its name, description, deadline, or status,  
**So that** the project reflects current plans.

**Acceptance Criteria:**
- Project details page shows metadata, progress %, member list, project tasks, and project activity feed.
- Only the project `owner` sees/can execute Edit and Delete actions; non-owner members receive `403 Forbidden` if attempting via API.

### US-3.3: Delete Project
**As a** project owner,  
**I want to** delete a project I no longer need,  
**So that** my workspace stays clean.

**Acceptance Criteria:**
- Clicking Delete opens a confirmation dialog warning that all associated tasks will be deleted.
- Confirming deletion removes the project, its tasks, task comments, and project activities from MongoDB.

### US-3.4: Manage Project Members
**As a** project owner,  
**I want to** add or remove registered users as project members,  
**So that** my team can collaborate on tasks.

**Acceptance Criteria:**
- Owner can search users by name/email and add them to `project.members`.
- Added members can view the project, create/edit tasks in it, and post comments.
- Removing a member unassigns any tasks in that project currently assigned to them and logs `MEMBER_REMOVED`.

---

## Epic 4: Task Management

### US-4.1: Create & Assign Task
**As a** project owner or member,  
**I want to** create a task with title, description, priority, due date, and assignee,  
**So that** work is clearly defined and tracked.

**Acceptance Criteria:**
- Task requires `title` and `project`. Default `status` is `Todo`, default `priority` is `Medium`.
- `assignedTo` (if provided) must be the project owner or a project member.
- Creating a task logs a `TASK_CREATED` activity.

### US-4.2: Search, Filter, and Sort Tasks
**As a** user,  
**I want to** search tasks by keyword and filter/sort them by status, priority, project, and due date,  
**So that** I can quickly find what to work on next.

**Acceptance Criteria:**
- Search matches task `title` or `description` (case-insensitive).
- Filters support `status` (`Todo`, `In Progress`, `Done`), `priority` (`Low`, `Medium`, `High`), and `projectId`.
- Sorting supports `dueDate`, `priority`, and `createdAt` (ascending/descending).

### US-4.3: Edit & Delete Task
**As a** project owner or member,  
**I want to** edit task details or delete a task,  
**So that** task information stays accurate.

**Acceptance Criteria:**
- Editing a task updates MongoDB and logs `TASK_UPDATED` (or `TASK_STATUS_CHANGED` if status changed).
- Deleting a task removes the task and its comments, and logs `TASK_DELETED`.

---

## Epic 5: Kanban Board

### US-5.1: Visualize & Drag-and-Drop Tasks
**As a** user,  
**I want to** view tasks organized into `Todo`, `In Progress`, and `Done` columns and drag cards between them,  
**So that** I can manage workflow visually.

**Acceptance Criteria:**
- Board renders three columns (`Todo`, `In Progress`, `Done`) with task counts in each column header.
- Users can filter the Kanban board by project.
- Dragging a card into another column immediately updates the UI and calls `PATCH /api/v1/tasks/:id/status`.
- If the API call fails, the card returns to its original column and an error toast is displayed.
- Each card also provides a quick status menu for keyboard/mobile accessibility.

---

## Epic 6: Comments & Activity History

### US-6.1: Task Comments
**As a** project member,  
**I want to** post and read comments on a task,  
**So that** discussions and blockers are documented in context.

**Acceptance Criteria:**
- Task detail drawer/modal displays existing comments with author name, avatar/initials, and timestamp.
- Submitting a non-empty comment saves it to MongoDB, appends it to the list, and logs `COMMENT_ADDED`.
- Comment author or project owner can delete a comment.

### US-6.2: Activity History
**As a** project member,  
**I want to** view an activity timeline for a project,  
**So that** I can see who created, updated, or completed tasks.

**Acceptance Criteria:**
- Project details page displays chronological activity entries (newest first) with actor name, action summary, and timestamp.
