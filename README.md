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

*(Add screenshots of Dashboard, Projects, Tasks, Kanban Board, and Task Comments after running/deploying.)*

## 14. Live Application Link

- **Frontend (Vercel):** https://sprintflow-navy.vercel.app
- **Backend API (Render):** https://sprintflow-pqfv.onrender.com (Health check: https://sprintflow-pqfv.onrender.com/api/v1/health)

## 15. GitHub Repository Link

- **Repository:** https://github.com/adityakumarsingh2/Sprintflow

## 16. Code0 AI Development Experience

*(Document your experience using the Code0 VS Code extension during development.)*

## 17. Code0 Development Activities (3–5 Genuine Activities)

*(Record 3–5 real Code0 interactions before final submission using the template below:)*
1. **Activity 1:**
   - **Problem:**
   - **Prompt/Instruction:**
   - **How Code0 Helped:**
   - **Independent Review/Test:**
   - **Final Result:**

## 18. Known Limitations

- **Stateless JWT Logout:** JWTs are stored in `localStorage` and discarded client-side on logout; server-side token blacklisting is not implemented in v1.0.
- **No Real-Time WebSockets:** Changes made by other team members appear on refresh or navigation rather than via live Socket.io push updates.
- **Render Free-Tier Cold Start:** Initial API requests after inactivity on Render's free tier may take 30–50 seconds.

## 19. Future Improvements

- Real-time collaboration updates with Socket.io
- Task subtasks, file attachments, and email notifications
- Refresh token rotation with HttpOnly cookies
- Drag-and-drop card reordering within the same Kanban column
