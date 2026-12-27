# UI/UX Specification: SprintFlow

## 1. Design Direction

SprintFlow uses a **clean, modern SaaS productivity aesthetic** inspired by Linear, Jira, and Notion, built with **Tailwind CSS** and **shadcn/ui**:
- **Clarity & Hierarchy:** High-contrast typography, generous whitespace, subtle `1px` borders (`border-slate-200`), and soft elevation on interactive cards and modals.
- **Scannable Status & Priority:** Consistent color-coded badges so users can scan priorities and statuses in milliseconds.
- **Zero-Friction Feedback:** Skeleton loaders during fetches, optimistic UI on Kanban drag-and-drop, inline Zod validation errors on forms, and non-intrusive toast notifications (`sonner` or shadcn `Toast`) for all mutations.

---

## 2. Color Palette

| Token / Role | Hex / Tailwind | Usage |
| :--- | :--- | :--- |
| **Primary Brand** | `#4F46E5` (`indigo-600`) | Primary buttons, active sidebar links, focus rings, progress bars |
| **Primary Hover** | `#4338CA` (`indigo-700`) | Button hover states |
| **App Background** | `#F8FAFC` (`slate-50`) | Main workspace canvas |
| **Surface / Card** | `#FFFFFF` (`white`) | Cards, modals, Kanban columns, sidebar |
| **Border** | `#E2E8F0` (`slate-200`) | Card borders, dividers, table lines |
| **Text Primary** | `#0F172A` (`slate-900`) | Headings, task titles, primary values |
| **Text Secondary** | `#64748B` (`slate-500`) | Subtitles, timestamps, metadata |
| **Status: Todo** | `#64748B` (`slate-500` / `slate-100` bg) | Todo badge & column accent |
| **Status: In Progress** | `#2563EB` (`blue-600` / `blue-50` bg) | In Progress badge & column accent |
| **Status: Done** | `#16A34A` (`green-600` / `green-50` bg) | Done badge & column accent |
| **Priority: Low** | `#0D9488` (`teal-600` / `teal-50` bg) | Low priority pill |
| **Priority: Medium** | `#D97706` (`amber-600` / `amber-50` bg) | Medium priority pill |
| **Priority: High / Overdue** | `#DC2626` (`red-600` / `red-50` bg) | High priority pill & overdue date warning |

---

## 3. Typography

- **Font Family:** `Inter` (loaded via Google Fonts / system fallback `-apple-system, BlinkMacSystemFont, sans-serif`).
- **Scale:**
  - Page Title (`h1`): `24px` (`text-2xl`), `font-semibold`, `tracking-tight`
  - Section Heading (`h2`): `18px` (`text-lg`), `font-semibold`
  - Card Title (`h3`): `15px` (`text-base`), `font-medium`
  - Body Text: `14px` (`text-sm`), `leading-relaxed`
  - Captions / Badges / Timestamps: `12px` (`text-xs`), `font-medium`

---

## 4. Layout & Navigation Architecture

### Desktop Layout (`>= 1024px`)
- **Fixed Left Sidebar (`240px` width):**
  - SprintFlow logo & brand mark
  - Primary navigation links:
    - `Dashboard` (`/dashboard`)
    - `Projects` (`/projects`)
    - `Tasks` (`/tasks`)
    - `Kanban Board` (`/kanban`)
  - Bottom section: `Profile` (`/profile`) + User avatar/name + `Logout` button
- **Top Header Bar (`64px` height):**
  - Current page title / breadcrumb on the left
  - Quick action button (`+ New Task` or `+ New Project`) + User menu on the right
- **Main Content Area:** Scrollable container with `max-w-7xl mx-auto p-6`.

### Tablet & Mobile Layout (`< 1024px`)
- Left sidebar collapses into a slide-over **Sheet / Drawer** triggered by a hamburger icon in the Top Header Bar.
- Grids stack cleanly (`grid-cols-1` on mobile, `grid-cols-2` on tablet, `grid-cols-3` or `4` on desktop).
- Kanban columns scroll horizontally (`overflow-x-auto`) with fixed minimum column width (`300px`) on mobile so cards remain readable.

---

## 5. Page-by-Page Wireframe Descriptions

### 5.1 Authentication Pages (`/login`, `/register`)
- Centered card (`max-w-md`) on a subtle `slate-50` background with SprintFlow branding above.
- **Login:** Email input, Password input (with eye-icon visibility toggle), Submit button with loading spinner, link to `/register`.
- **Register:** Full Name, Email, Password, Confirm Password, Submit button, link to `/login`.

### 5.2 Dashboard (`/dashboard`)
- **Row 1 (KPI Stat Cards — 4 or 6 cards):** Total Projects, Total Tasks, Completed (`Done`), In Progress, Pending (`Todo`), Overdue Tasks (highlighted in red when `> 0`).
- **Row 2 (Progress Banner):** Overall Task Completion progress bar (`completedTasks / totalTasks`) + Priority breakdown pills.
- **Row 3 (2-Column Split):**
  - Left (60%): **Recent Projects** cards showing name, status badge, deadline, task count, and progress bar.
  - Right (40%): **Recent Activity** timeline showing avatar initials, action description, and relative timestamp.

### 5.3 Projects Page (`/projects`) & Project Details (`/projects/:id`)
- **`/projects`:** Header with `+ New Project` button, status filter tabs (`All`, `Active`, `Completed`, `Archived`), and a responsive 3-column grid of Project Cards. Each card shows title, truncated description, deadline, member avatars, task count, and progress bar.
- **`/projects/:id`:**
  - Header: Project title, status badge, deadline, and (for owner only) `Edit`, `Manage Members`, and `Delete` buttons.
  - Summary bar: Progress % and member list chips.
  - Tabs: **Tasks** (project-scoped task table/list + `+ Add Task`), **Kanban** (project-scoped board), **Activity** (project activity timeline).

### 5.4 Tasks Page (`/tasks`)
- **Toolbar:** Search input, Project dropdown filter, Status filter, Priority filter, Sort dropdown (`Due Date`, `Priority`, `Newest`), and `+ New Task` button.
- **Task List / Table:** Columns for Title (click to open Task Detail Drawer), Project badge, Priority pill, Status dropdown/badge, Assignee, Due Date (red if overdue), and Edit/Delete actions.

### 5.5 Kanban Board (`/kanban`)
- **Toolbar:** Project filter dropdown (defaults to "All Projects" or selected project) + `+ New Task` button.
- **3 Columns:** `Todo`, `In Progress`, `Done` with task count badge in each header.
- **Task Cards:** Title, Project tag, Priority pill, Due Date (with overdue indicator), Assignee initials, and a `...` quick-move status menu for accessibility/mobile. Clicking the card opens the Task Detail Drawer (with Comments).

### 5.6 Task Detail Drawer / Modal
- Displays full task title, description, status selector, priority badge, due date, assignee, and project link.
- **Comments Section:** Chronological list of comments (`author.name`, timestamp, content, delete button for author/owner) + comment input box with `Post` button.

### 5.7 Profile Page (`/profile`)
- Card showing user avatar initials, read-only email, and editable form for `name`, `jobTitle`, and `bio` with `Save Changes` button.
