# Product Requirements Document (PRD): SprintFlow

**Version:** 1.0  
**Status:** Phase 1 – Approved Planning Baseline  
**Product:** SprintFlow – Project & Task Management SaaS Platform  

---

## 1. Project Overview

**SprintFlow** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) Project and Task Management SaaS platform. It provides individuals and small-to-medium teams with a centralized workspace to organize projects, break work down into prioritized tasks, track deadlines, visualize progress on an interactive Kanban board, and maintain an audit trail of team activity and task discussions.

---

## 2. Problem Statement

Managing multiple concurrent projects, tracking task statuses, enforcing deadlines, and monitoring team progress across scattered spreadsheets, chat threads, or sticky notes leads to:
- **Lack of visibility:** Managers and contributors cannot quickly see what is pending, in progress, completed, or overdue.
- **Missed deadlines:** Without centralized due dates and overdue indicators, critical deliverables slip.
- **Fragmented collaboration:** Context around a task (decisions, status changes, comments) is lost when not attached directly to the task.
- **Unauthorized or accidental changes:** Shared documents lack clear ownership and role-based boundaries.

---

## 3. Proposed Solution

SprintFlow solves these problems by delivering a clean, responsive, SaaS-style web application backed by a secure REST API and MongoDB Atlas:
1. **Centralized Dashboard:** Real-time, database-calculated metrics for total projects, task counts by status, overdue tasks, completion rate, recent projects, and recent activities.
2. **Project Management:** Full CRUD for projects with descriptions, deadlines, member management, and automatic progress calculation based on completed tasks.
3. **Task Management:** Full CRUD for tasks with priorities (`Low`, `Medium`, `High`), statuses (`Todo`, `In Progress`, `Done`), due dates, assignees, search, filtering, and sorting.
4. **Interactive Kanban Board:** Three-column drag-and-drop board (`Todo`, `In Progress`, `Done`) with optimistic UI updates, persistence to MongoDB, and graceful rollback on failure.
5. **Comments & Activity History:** Task-level comment threads and automatic project-level activity logs for key actions.
6. **Strict Security & Ownership:** JWT-based authentication, bcrypt password hashing, Zod input validation, and resource-level authorization ensuring users only access projects and tasks they own or belong to.

---

## 4. Product Objectives

| Objective | Success Metric |
| :--- | :--- |
| **Centralized Visibility** | Dashboard displays 100% database-accurate counts for projects, tasks, and overdue items. |
| **Seamless Task Execution** | Users can create, filter, sort, and move tasks across Kanban columns in ≤ 2 clicks/interactions. |
| **Data Integrity & Security** | Zero unauthorized access to projects/tasks; passwords hashed with bcrypt; all inputs validated. |
| **Production Readiness** | Deployed on Vercel (Frontend), Render (Backend), and MongoDB Atlas with automated Jest + Supertest coverage. |
| **72-Hour Feasibility** | Scope is tightly focused on high-value core workflows without over-engineering. |

---

## 5. Target Users & Personas

### Persona 1: Alex Rivera — Team Lead / Project Owner
- **Role:** Engineering Lead managing 3–5 concurrent client or internal projects.
- **Pain Points:** Needs a quick daily overview of overdue tasks, overall project completion percentages, and recent team activity without asking for status updates.
- **Goals:** Create projects, set deadlines, invite team members, assign high-priority tasks, and monitor progress from the Dashboard.

### Persona 2: Priya Nair — Software Developer / Contributor
- **Role:** Individual contributor working across 2–3 assigned projects.
- **Pain Points:** Wants to filter tasks by priority/status, update task status effortlessly as work progresses, and leave comments on blockers.
- **Goals:** Use the Kanban board to drag tasks from `Todo` → `In Progress` → `Done`, view due dates, and collaborate via task comments.

---

## 6. Functional Requirements

### 6.1 Authentication & User Management (FR-AUTH)
- **FR-AUTH-01:** Users can register with name, email, and password.
- **FR-AUTH-02:** Users can log in with email and password and receive a signed JWT.
- **FR-AUTH-03:** Passwords must be hashed before storage using bcrypt; password hashes are never returned in API responses.
- **FR-AUTH-04:** Authenticated users can view and update their profile (`name`, `jobTitle`, `bio`, `avatar`).
- **FR-AUTH-05:** Users can log out, clearing client-side authentication state and tokens.
- **FR-AUTH-06:** Unauthenticated requests to protected routes redirect to `/login` (frontend) or return `401 Unauthorized` (backend).

### 6.2 Dashboard (FR-DASH)
- **FR-DASH-01:** Display total projects, total tasks, completed tasks (`Done`), pending tasks (`Todo`), in-progress tasks (`In Progress`), and overdue tasks (`dueDate < now` and `status !== 'Done'`).
- **FR-DASH-02:** Display overall task completion percentage and priority breakdown.
- **FR-DASH-03:** Display recent projects (with progress bars) and recent activity feed.
- **FR-DASH-04:** All statistics are computed dynamically from MongoDB records scoped to the user's accessible projects.

### 6.3 Project Management (FR-PROJ)
- **FR-PROJ-01:** Users can create projects with `name`, `description`, `deadline`, and `status` (`Active`, `Completed`, `Archived`).
- **FR-PROJ-02:** Users can view a list of projects they own or are a member of.
- **FR-PROJ-03:** Users can view detailed project pages showing project metadata, progress bar, member list, tasks, and activity history.
- **FR-PROJ-04:** Only the project `owner` can edit project details, add/remove members, or delete the project.
- **FR-PROJ-05:** Deleting a project cascades deletion to its associated tasks, comments, and activities.

### 6.4 Task Management (FR-TASK)
- **FR-TASK-01:** Project owners and members can create tasks within an accessible project.
- **FR-TASK-02:** Tasks support `title`, `description`, `status` (`Todo`, `In Progress`, `Done`), `priority` (`Low`, `Medium`, `High`), `dueDate`, and `assignedTo`.
- **FR-TASK-03:** Users can search tasks by title/description, filter by `status`, `priority`, and `project`, and sort by `dueDate`, `priority`, or `createdAt`.
- **FR-TASK-04:** Users can edit and delete tasks within projects they have access to.
- **FR-TASK-05:** Overdue tasks (past `dueDate` and not `Done`) are visually highlighted.

### 6.5 Kanban Board (FR-KANB)
- **FR-KANB-01:** Display three columns: `Todo`, `In Progress`, and `Done`.
- **FR-KANB-02:** Support drag-and-drop of task cards between columns (with accessible status dropdown fallback for keyboard/mobile).
- **FR-KANB-03:** Persist status changes via `PATCH /api/v1/tasks/:id/status` in MongoDB.
- **FR-KANB-04:** Provide immediate visual feedback (optimistic update + drag overlay) and revert state with an error toast if the API request fails.

### 6.6 Comments & Activity History (FR-COMM / FR-ACT)
- **FR-COMM-01:** Authorized project users can add comments to tasks and view comments ordered chronologically with author name and timestamp.
- **FR-COMM-02:** Comment authors (or the project owner) can delete their own comments.
- **FR-ACT-01:** Automatically record activity entries when projects are created/updated, members are added/removed, tasks are created/updated/status-changed/deleted, or comments are added.

---

## 7. Non-Functional Requirements

| Category | Requirement |
| :--- | :--- |
| **Security** | JWT authentication, bcrypt password hashing (10+ salt rounds), Helmet security headers, CORS allowlist, rate limiting on auth/API routes, Zod schema validation on all inputs. |
| **Performance** | MongoDB indexes on foreign keys and filter fields (`owner`, `members`, `project`, `status`, `priority`, `dueDate`). API list endpoints support pagination. |
| **Usability & UI** | Responsive design supporting desktop (1280px+), tablet (768px+), and mobile (375px+). Loading skeletons, empty states, and toast notifications for all mutations. |
| **Maintainability** | Modular React components, isolated API service layer (`axios`), and Express layered architecture (`routes → controllers → services → models`). |
| **Reliability** | Centralized error handling middleware; graceful UI error states; automated Jest + Supertest suite covering auth, projects, tasks, and integration flows. |

---

## 8. Feature Priorities (MoSCoW)

- **Must Have (P0):** Authentication (Register, Login, JWT, Protected Routes), Project CRUD, Task CRUD, Dashboard Metrics, Kanban Board with Drag-and-Drop & Persistence, Authorization checks.
- **Should Have (P1):** Task Search, Filtering & Sorting, Project Member Management, Task Comments, Project & Global Activity History, User Profile editing.
- **Could Have (P2):** Dark/Light theme toggle, Task priority distribution chart on Dashboard.
- **Won't Have / Out of Scope (v1.0):** Real-time WebSockets/Socket.io, File attachments/S3 uploads, Email/SMTP notifications, Subtasks/checklists, Gantt charts, Billing/Stripe subscriptions, OAuth/SSO.

---

## 9. Edge Cases & Missing Requirements Analysis

1. **Cascade Deletion:** Deleting a project must delete all its tasks, comments on those tasks, and project activities so no orphaned documents remain in MongoDB.
2. **Task Assignment Validation:** A task's `assignedTo` user must be either the project `owner` or in the project's `members` array. Assigning to an unrelated user must be rejected with `400 Bad Request`.
3. **Member Removal Impact:** If a member is removed from a project, any tasks assigned to them in that project should have `assignedTo` reset to `null` (unassigned) rather than leaving an unauthorized assignee.
4. **Overdue Definition:** A task with `dueDate` in the past is only considered overdue if `status !== 'Done'`. Completed tasks are never marked overdue.
5. **Kanban Optimistic Failure:** If a user drags a card from `Todo` to `Done` and the network/server fails, the UI must roll back the card to `Todo` and display a clear error notification.
6. **Duplicate Member Prevention:** Adding an already-present member or the project owner to `members` should be handled idempotently or return a clear `400` validation message.
7. **Invalid MongoDB ObjectIds:** Passing malformed IDs (e.g., `/projects/123`) must return `400 Bad Request` via centralized error handling, not `500 Internal Server Error`.

---

## 10. Technical Risks & Mitigations

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Cross-Origin Auth (Vercel ↔ Render)** | Cookies blocked by browsers on cross-domain requests. | Use `Authorization: Bearer <token>` JWT headers instead of cross-site cookies, paired with strict CORS allowlist. |
| **72-Hour Scope Creep** | Incomplete features or untested code before deadline. | Strictly defer P2/out-of-scope items; follow the 3-phase plan; build core CRUD + Kanban before comments/activity polish. |
| **Drag-and-Drop Mobile/Keyboard Issues** | HTML5 native drag-and-drop fails on touch screens. | Use `@dnd-kit/core` (pointer + touch + keyboard support) AND include a quick status-change dropdown on every task card. |
| **Render Free-Tier Cold Starts** | First API request after idle takes 30–50s, looking like a freeze. | Show clear loading skeletons on frontend and configure Axios timeout + retry/friendly message. |
