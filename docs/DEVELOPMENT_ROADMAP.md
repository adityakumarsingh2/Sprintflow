# Development Roadmap: SprintFlow

This roadmap tracks all deliverables across the three mandatory phases, tailored to the 72-hour assessment timeline.

---

## Phase 1: Product Planning, Documentation & System Architecture
- [x] `docs/PRD.md` — Product requirements, scope, edge cases, risks
- [x] `docs/USER_STORIES.md` — User stories and testable acceptance criteria
- [x] `docs/WORKFLOWS.md` — Core user journeys & Mermaid sequence/flow diagrams
- [x] `docs/DATABASE_DESIGN.md` — ER diagram, 5 Mongoose schemas, indexes, cascade rules
- [x] `docs/API_DOCUMENTATION.md` — Complete `/api/v1` REST specification
- [x] `docs/SYSTEM_ARCHITECTURE.md` — Frontend/backend layers, JWT auth, error handling
- [x] `docs/FOLDER_STRUCTURE.md` — Modular `frontend/` and `backend/` directory layout
- [x] `docs/UI_UX_SPECIFICATION.md` — Color palette, typography, responsive wireframes
- [x] `docs/DEVELOPMENT_ROADMAP.md` — Phased implementation checklist

**Gate:** User review and explicit approval required before starting Phase 2.

---

## Phase 2: Complete Frontend Development (UI + Mock Service Layer)
*Dependency: Phase 1 approved.*

### 2.1 Project Setup & Design System
- [ ] Initialize `frontend/` with Vite + React (JavaScript)
- [ ] Configure Tailwind CSS and `shadcn/ui` components
- [ ] Install `react-router-dom`, `axios`, `react-hook-form`, `zod`, `@hookform/resolvers`, `lucide-react`, `@dnd-kit/core`, `@dnd-kit/sortable`
- [ ] Set up `src/services/apiClient.js` and isolated mock-backed service layer

### 2.2 Layout & Authentication UI
- [ ] Build `AuthContext` and `ProtectedRoute`
- [ ] Build `LoginPage` and `RegisterPage` with React Hook Form + Zod + password visibility toggle
- [ ] Build responsive `AppLayout` (Sidebar, Mobile Sheet Drawer, Header, User Menu)
- [ ] Build `ProfilePage`

### 2.3 Core Feature Interfaces
- [ ] **Dashboard (`/dashboard`):** KPI stat cards, completion bar, recent projects, activity feed
- [ ] **Projects (`/projects`, `/projects/:id`):** Project cards, create/edit modal, delete confirmation, member manager, project details tabs
- [ ] **Tasks (`/tasks`):** Task table, create/edit modal, delete confirmation, search, status/priority/project filters, sorting, overdue indicators
- [ ] **Kanban (`/kanban`):** 3-column board (`Todo`, `In Progress`, `Done`) with `@dnd-kit` drag-and-drop + quick status menu fallback
- [ ] **Comments & Activity:** `TaskDetailDrawer` with comment thread + project activity timeline

### 2.4 Frontend Verification
- [ ] Verify responsive behavior (desktop, tablet, mobile)
- [ ] Verify form validation, loading skeletons, empty states, and toast notifications
- [ ] Build check (`npm run build`) passes cleanly

**Gate:** User review and explicit approval required before starting Phase 3.

---

## Phase 3: Backend Development, Integration, Testing & Deployment
*Dependency: Phase 2 approved.*

### 3.1 Backend Setup & Database Models
- [ ] Initialize `backend/` with Express, Mongoose, `bcryptjs`, `jsonwebtoken`, `zod`, `cors`, `helmet`, `express-rate-limit`, `dotenv`
- [ ] Configure MongoDB Atlas connection (`src/config/db.js`)
- [ ] Implement Mongoose models: `User`, `Project`, `Task`, `Comment`, `Activity` with indexes

### 3.2 Auth, Middleware & REST APIs
- [ ] Implement `auth.middleware.js`, `validate.middleware.js`, `error.middleware.js`, `rateLimit.middleware.js`
- [ ] Implement Auth & User APIs (`/auth/*`, `/users/*`)
- [ ] Implement Project CRUD & Member APIs (`/projects/*`) with owner-only guards and cascade delete
- [ ] Implement Task CRUD & Status APIs (`/tasks/*`) with search, filter, sort, pagination
- [ ] Implement Dashboard stats API (`/dashboard/stats`)
- [ ] Implement Comments (`/tasks/:taskId/comments`, `/comments/:id`) & Activities (`/activities`, `/projects/:projectId/activities`)

### 3.3 Frontend–Backend Integration
- [ ] Replace Phase 2 mock data in `frontend/src/services/*` with live `apiClient` calls
- [ ] Verify end-to-end flows: Register/Login → Dashboard → Project CRUD & Members → Task CRUD & Filters → Kanban Drag-and-Drop Persistence → Comments & Activity Feed

### 3.4 Automated Testing & QA
- [ ] Configure Jest + Supertest + isolated test database
- [ ] Write & run tests for Auth, Projects, Tasks, and Integration workflows
- [ ] Document 3–5 genuine **Code0** AI development activities

### 3.5 Deployment & Final Documentation
- [ ] Deploy Backend to **Render** with production env vars
- [ ] Deploy Frontend to **Vercel** pointing to Render API URL
- [ ] Verify live deployed application end-to-end
- [ ] Finalize root `README.md` with screenshots, live links, API docs, and Code0 logs
