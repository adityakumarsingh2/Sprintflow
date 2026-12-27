# SprintFlow — Project & Task Management Platform

SprintFlow is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) SaaS-style Project & Task Management platform built with a clean, modular architecture, JWT authentication, an interactive Kanban board, and automated Jest + Supertest API tests.

---

## 1. Project Overview

SprintFlow provides individuals and teams with a centralized workspace to organize projects, prioritize tasks, track deadlines, visualize progress on a drag-and-drop Kanban board, and collaborate via task comments and activity timelines.

## 2. Problem Statement

Managing concurrent projects across scattered spreadsheets and chat threads leads to poor visibility, missed deadlines, lost task context, and unclear ownership. SprintFlow centralizes project tracking with database-backed analytics, role-based project ownership, and real-time status workflows.

## 3. Features

- **Authentication & Profile Management:** Registration, login, bcrypt password hashing, JWT Bearer authentication, protected routes, and profile editing.
- **Dashboard Analytics:** Live MongoDB-calculated counts for total projects, total tasks, completed, in-progress, pending (`Todo`), and overdue tasks, completion percentage, recent projects, and activity feed.
- **Project Management:** Full CRUD, deadlines, status tracking (`Active`, `Completed`, `Archived`), owner-only member management, progress bars, and cascade deletion.
- **Task Management:** Full CRUD, priorities (`Low`, `Medium`, `High`), statuses (`Todo`, `In Progress`, `Done`), due dates, overdue indicators, keyword search, filtering, and sorting.
- **Interactive Kanban Board:** 3-column drag-and-drop board (`@dnd-kit/core`) with optimistic UI updates, MongoDB persistence, error rollback, and accessible status dropdowns.
- **Comments & Activity History:** Task-level comment threads and automatic project activity audit logs.

## 4. Technology Stack

- **Frontend:** React 18, Vite, JavaScript, Tailwind CSS, shadcn/ui-style components, React Router DOM, Axios, React Context API, React Hook Form, Zod, `@dnd-kit/core`, Sonner
- **Backend:** Node.js, Express.js, JavaScript, Mongoose, Zod, `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`
- **Database:** MongoDB Atlas
- **Testing:** Jest, Supertest, `mongodb-memory-server`
- **Deployment:** Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

## 5. Architecture Overview

- **Frontend:** Component-based React SPA with an isolated `src/services/` Axios layer, `AuthContext` for session state, and `ProtectedRoute` guards.
- **Backend:** Layered Express REST API (`Routes → Middleware (Auth + Zod) → Controllers → Services → Mongoose Models → Centralized Error Handler`).

For full diagrams and details, see [docs/SYSTEM_ARCHITECTURE.md](./docs/SYSTEM_ARCHITECTURE.md).

## 6. Folder Structure

See [docs/FOLDER_STRUCTURE.md](./docs/FOLDER_STRUCTURE.md) for the complete `frontend/`, `backend/`, and `docs/` layout.

## 7. Database Design

Five normalized Mongoose collections with indexes and cascade consistency:
- `User`, `Project`, `Task`, `Comment`, `Activity`

See [docs/DATABASE_DESIGN.md](./docs/DATABASE_DESIGN.md) for the ER diagram and schema rules.

## 8. API Documentation

Base URL: `/api/v1` — covers `/health`, `/auth/*`, `/users/*`, `/dashboard/stats`, `/projects/*`, `/tasks/*`, `/comments/*`, and `/activities`.

See [docs/API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) for all endpoints, request/response formats, and status codes.

## 9. Installation Instructions

```bash
# Clone repository
git clone <your-github-repo-url>
cd sprintflow

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

## 10. Environment Variable Configuration

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/sprintflow?retryWrites=true&w=majority
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env` and configure:
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

## 11. Local Development Instructions

Start the backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

## 12. Testing Instructions

Run the automated Jest + Supertest suite (uses `mongodb-memory-server` for isolated database testing):

```bash
cd backend
npm test
```

## 13. Screenshots
<img width="1863" height="872" alt="image" src="https://github.com/user-attachments/assets/56fca784-751c-4bfb-bd0b-d9bb1ee969cc" />

<img width="1871" height="888" alt="image" src="https://github.com/user-attachments/assets/4e62b816-d31e-4165-97c6-1d513502ecf3" />
<img width="1906" height="853" alt="image" src="https://github.com/user-attachments/assets/08961a91-3d2f-4a53-82b4-ca8727f55a31" />
<img width="1880" height="866" alt="image" src="https://github.com/user-attachments/assets/ae2d4491-b8de-471b-a531-8d58ef91af52" />


## 14. Live Application Link

- **Frontend (Vercel):** https://sprintflow-navy.vercel.app
- **Backend API (Render):** https://sprintflow-pqfv.onrender.com (Health check: https://sprintflow-pqfv.onrender.com/api/v1/health)

## 15. GitHub Repository Link

- **Repository:** https://github.com/adityakumarsingh2/Sprintflow
## 16. AI-Assisted Development Experience
During SprintFlow development, AI-assisted development workflows were used to improve development efficiency, explore implementation approaches, identify potential edge cases, and maintain code quality.
AI assistance was used as a supporting engineering resource, while all architectural decisions, implementation reviews, debugging, and final verification were independently reviewed and tested.
The development process emphasized:
- Breaking requirements into three structured phases (Planning → Frontend → Backend & Integration).
- Reviewing proposed schemas, API contracts, and components before accepting them.
- Understanding every layer of the generated codebase rather than copying blindly.
- Verifying API behavior, authorization rules, and database operations with automated tests.
- Prioritizing maintainability, security, and production readiness.
**Code0 Extension:** The recommended Code0 VS Code extension could not be successfully incorporated into the development workflow. Consequently, no specific Code0 interactions or outcomes are claimed in this submission.
## 17. AI-Assisted Development Activities
The following activities describe the AI-assisted engineering workflow followed during SprintFlow development (not presented as Code0 interactions):
### Activity 1: Application Architecture and Project Structure
- **Problem:** Establishing a maintainable architecture for a full-stack MERN application within a 72-hour timeline.
- **Approach:** Evaluated modular frontend and backend structures with clear separation between React UI components/services and Express routes, middleware, controllers, services, and Mongoose models.
- **Independent Review:** Reviewed folder responsibilities, dependency boundaries, and the Phase 1 architecture docs before writing any application code.
- **Outcome:** Established a clean, modular monorepo structure (`docs/`, `frontend/`, `backend/`).
### Activity 2: Backend API Design and Implementation
- **Problem:** Implementing consistent REST APIs for authentication, projects, tasks, comments, and activities.
- **Approach:** Used AI-assisted guidance to structure `/api/v1` endpoints, Zod request validation, Bearer JWT authentication, and centralized error handling.
- **Independent Review:** Reviewed HTTP status codes, project owner vs. member authorization rules, and cascade deletion behavior.
- **Outcome:** Implemented a layered Express.js API with uniform `{ success, message, data }` responses and proper `400`/`401`/`403`/`404`/`409` handling.
### Activity 3: MongoDB Schema Design
- **Problem:** Designing normalized database relationships between users, projects, tasks, comments, and activities.
- **Approach:** Evaluated Mongoose schema structures, `ObjectId` references, field validation rules, timestamps, and compound indexing strategies.
- **Independent Review:** Verified resource ownership checks, task assignee validation against project membership, and cascade cleanup on deletion.
- **Outcome:** Established five Mongoose collections (`User`, `Project`, `Task`, `Comment`, `Activity`) with appropriate references and indexes.
### Activity 4: Debugging and Deployment Readiness
- **Problem:** Ensuring smooth production deployment across Vercel (frontend), Render (backend), and MongoDB Atlas.
- **Approach:** Investigated reverse-proxy rate limiting (`express-rate-limit` behind Render's proxy), cross-origin CORS configuration, and MongoDB Atlas connection handling.
- **Independent Review:** Added `app.set('trust proxy', 1)` in `backend/src/app.js`, configured `frontend/vercel.json` for SPA routing, and verified live health and API endpoints.
- **Outcome:** Successfully deployed the frontend to Vercel and the backend API to Render connected to MongoDB Atlas.
### Activity 5: Automated API Testing and Validation
- **Problem:** Verifying that backend APIs behave reliably under both valid and unauthorized/invalid conditions.
- **Approach:** Built automated Jest and Supertest suites backed by `mongodb-memory-server` for isolated, repeatable test runs.
- **Independent Review:** Executed `npm test` after changes and verified all assertions across auth, project CRUD/ownership, task filtering/status updates, and end-to-end integration.
- **Outcome:** All 4 test suites (7 tests) pass cleanly (`auth.test.js`, `project.test.js`, `task.test.js`, `integration.test.js`).
## 18. Known Limitations

- **Stateless JWT Logout:** JWTs are stored in `localStorage` and discarded client-side on logout; server-side token blacklisting is not implemented in v1.0.
- **No Real-Time WebSockets:** Changes made by other team members appear on refresh or navigation rather than via live Socket.io push updates.
- **Render Free-Tier Cold Start:** Initial API requests after inactivity on Render's free tier may take 30–50 seconds.

## 19. Future Improvements

- Real-time collaboration updates with Socket.io
- Task subtasks, file attachments, and email notifications
- Refresh token rotation with HttpOnly cookies
- Drag-and-drop card reordering within the same Kanban column
