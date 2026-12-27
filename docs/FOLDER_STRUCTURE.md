# Folder Structure: SprintFlow

The repository uses a clean monorepo-style layout with separate `frontend/` and `backend/` directories plus `/docs` at the root.

```text
sprintflow/
├── docs/                               # Phase 1 Planning & Architecture Documentation
│   ├── PRD.md
│   ├── USER_STORIES.md
│   ├── WORKFLOWS.md
│   ├── DATABASE_DESIGN.md
│   ├── API_DOCUMENTATION.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── FOLDER_STRUCTURE.md
│   ├── UI_UX_SPECIFICATION.md
│   └── DEVELOPMENT_ROADMAP.md
│
├── frontend/                           # React + Vite + Tailwind + shadcn/ui
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                     # shadcn/ui primitives (Button, Card, Dialog, Input, etc.)
│   │   │   ├── layout/                 # AppLayout, Sidebar, Header, ProtectedRoute
│   │   │   ├── dashboard/              # StatCard, RecentProjects, ActivityFeed, CompletionChart
│   │   │   ├── projects/               # ProjectCard, ProjectFormModal, MemberManager, DeleteProjectDialog
│   │   │   ├── tasks/                  # TaskTable, TaskFormModal, TaskFilters, TaskDetailDrawer, CommentSection
│   │   │   └── kanban/                 # KanbanBoard, KanbanColumn, KanbanCard
│   │   ├── context/
│   │   │   └── AuthContext.jsx         # Auth state, token persistence, login/register/logout
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   └── useDebounce.js
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   └── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── ProjectsPage.jsx
│   │   │   ├── ProjectDetailsPage.jsx
│   │   │   ├── TasksPage.jsx
│   │   │   ├── KanbanPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── services/                   # API abstraction layer (Axios)
│   │   │   ├── apiClient.js            # Axios instance + auth/error interceptors
│   │   │   ├── authService.js
│   │   │   ├── dashboardService.js
│   │   │   ├── projectService.js
│   │   │   ├── taskService.js
│   │   │   ├── commentService.js
│   │   │   └── activityService.js
│   │   ├── lib/
│   │   │   ├── utils.js                # cn() helper, date/overdue formatters
│   │   │   └── validators.js           # Zod schemas for frontend forms
│   │   ├── data/
│   │   │   └── mockData.js             # Temporary Phase 2 mock data (removed in Phase 3)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/                            # Node.js + Express + Mongoose
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                   # MongoDB Atlas connection
│   │   │   └── env.js                  # Environment variable loader & validation
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Project.js
│   │   │   ├── Task.js
│   │   │   ├── Comment.js
│   │   │   └── Activity.js
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── user.controller.js
│   │   │   ├── dashboard.controller.js
│   │   │   ├── project.controller.js
│   │   │   ├── task.controller.js
│   │   │   ├── comment.controller.js
│   │   │   └── activity.controller.js
│   │   ├── services/
│   │   │   ├── auth.service.js
│   │   │   ├── user.service.js
│   │   │   ├── dashboard.service.js
│   │   │   ├── project.service.js
│   │   │   ├── task.service.js
│   │   │   ├── comment.service.js
│   │   │   └── activity.service.js
│   │   ├── routes/
│   │   │   ├── index.js                # Mounts /v1 routes + /health
│   │   │   ├── auth.routes.js
│   │   │   ├── user.routes.js
│   │   │   ├── dashboard.routes.js
│   │   │   ├── project.routes.js
│   │   │   ├── task.routes.js
│   │   │   ├── comment.routes.js
│   │   │   └── activity.routes.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js      # JWT verification
│   │   │   ├── validate.middleware.js  # Zod request validation
│   │   │   ├── rateLimit.middleware.js # Auth & general rate limiters
│   │   │   └── error.middleware.js     # Centralized error handler
│   │   ├── validators/                 # Zod schemas for API requests
│   │   │   ├── auth.validator.js
│   │   │   ├── user.validator.js
│   │   │   ├── project.validator.js
│   │   │   ├── task.validator.js
│   │   │   └── comment.validator.js
│   │   ├── utils/
│   │   │   ├── AppError.js
│   │   │   ├── asyncHandler.js
│   │   │   ├── apiResponse.js
│   │   │   └── jwt.js
│   │   ├── app.js                      # Express app setup (exported for Supertest)
│   │   └── server.js                   # Server entry point (connects DB & listens)
│   ├── tests/
│   │   ├── setup.js                    # Test DB setup/teardown
│   │   ├── auth.test.js
│   │   ├── project.test.js
│   │   ├── task.test.js
│   │   └── integration.test.js
│   ├── .env.example
│   ├── jest.config.js
│   └── package.json
│
├── .gitignore
└── README.md
```
