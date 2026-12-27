// Temporary Phase 2 mock data store. Replaced by live Express + MongoDB APIs in Phase 3.

const now = Date.now();
const day = 86400000;

export const mockUsers = [
  {
    _id: 'u1',
    name: 'Alex Rivera',
    email: 'alex@sprintflow.io',
    jobTitle: 'Engineering Lead',
    bio: 'Leading product delivery and sprint execution at SprintFlow.',
    avatar: '',
    createdAt: new Date(now - 30 * day).toISOString(),
  },
  {
    _id: 'u2',
    name: 'Priya Nair',
    email: 'priya@sprintflow.io',
    jobTitle: 'Full-Stack Developer',
    bio: 'Focused on React UI architecture and REST APIs.',
    avatar: '',
    createdAt: new Date(now - 25 * day).toISOString(),
  },
  {
    _id: 'u3',
    name: 'Marcus Chen',
    email: 'marcus@sprintflow.io',
    jobTitle: 'UI/UX Designer',
    bio: 'Designing intuitive workflows and SaaS interfaces.',
    avatar: '',
    createdAt: new Date(now - 20 * day).toISOString(),
  },
];

export const initialProjects = [
  {
    _id: 'p1',
    name: 'SprintFlow SaaS Launch',
    description: 'Core MVP development, authentication, Kanban board, and cloud deployment.',
    owner: mockUsers[0],
    members: [mockUsers[1], mockUsers[2]],
    deadline: new Date(now + 14 * day).toISOString(),
    status: 'Active',
    createdAt: new Date(now - 10 * day).toISOString(),
    updatedAt: new Date(now - 1 * day).toISOString(),
  },
  {
    _id: 'p2',
    name: 'Customer Onboarding Portal',
    description: 'Self-serve onboarding checklists, welcome emails, and interactive product tour.',
    owner: mockUsers[0],
    members: [mockUsers[1]],
    deadline: new Date(now + 21 * day).toISOString(),
    status: 'Active',
    createdAt: new Date(now - 7 * day).toISOString(),
    updatedAt: new Date(now - 2 * day).toISOString(),
  },
  {
    _id: 'p3',
    name: 'Q4 Design System Refresh',
    description: 'Standardize typography, spacing tokens, and accessible form controls.',
    owner: mockUsers[2],
    members: [mockUsers[0]],
    deadline: new Date(now - 2 * day).toISOString(),
    status: 'Completed',
    createdAt: new Date(now - 20 * day).toISOString(),
    updatedAt: new Date(now - 3 * day).toISOString(),
  },
];

export const initialTasks = [
  {
    _id: 't1',
    title: 'Design database schema & ER diagram',
    description: 'Finalize Mongoose models for User, Project, Task, Comment, and Activity.',
    project: { _id: 'p1', name: 'SprintFlow SaaS Launch' },
    assignedTo: mockUsers[0],
    createdBy: mockUsers[0],
    status: 'Done',
    priority: 'High',
    dueDate: new Date(now - 3 * day).toISOString(),
    createdAt: new Date(now - 9 * day).toISOString(),
    updatedAt: new Date(now - 4 * day).toISOString(),
  },
  {
    _id: 't2',
    title: 'Build Kanban drag-and-drop board',
    description: 'Implement 3-column board with @dnd-kit and optimistic status rollback.',
    project: { _id: 'p1', name: 'SprintFlow SaaS Launch' },
    assignedTo: mockUsers[1],
    createdBy: mockUsers[0],
    status: 'In Progress',
    priority: 'High',
    dueDate: new Date(now + 2 * day).toISOString(),
    createdAt: new Date(now - 6 * day).toISOString(),
    updatedAt: new Date(now - 1 * day).toISOString(),
  },
  {
    _id: 't3',
    title: 'Implement JWT authentication middleware',
    description: 'Protect routes with Bearer token verification and resource ownership checks.',
    project: { _id: 'p1', name: 'SprintFlow SaaS Launch' },
    assignedTo: mockUsers[0],
    createdBy: mockUsers[0],
    status: 'Todo',
    priority: 'High',
    dueDate: new Date(now - 1 * day).toISOString(), // Overdue
    createdAt: new Date(now - 5 * day).toISOString(),
    updatedAt: new Date(now - 5 * day).toISOString(),
  },
  {
    _id: 't4',
    title: 'Create onboarding welcome checklist UI',
    description: 'Build interactive 4-step checklist widget for new workspace signups.',
    project: { _id: 'p2', name: 'Customer Onboarding Portal' },
    assignedTo: mockUsers[1],
    createdBy: mockUsers[0],
    status: 'Todo',
    priority: 'Medium',
    dueDate: new Date(now + 5 * day).toISOString(),
    createdAt: new Date(now - 4 * day).toISOString(),
    updatedAt: new Date(now - 4 * day).toISOString(),
  },
  {
    _id: 't5',
    title: 'Write Jest & Supertest API test suite',
    description: 'Cover auth, project CRUD, task filters, and unauthorized access scenarios.',
    project: { _id: 'p1', name: 'SprintFlow SaaS Launch' },
    assignedTo: mockUsers[1],
    createdBy: mockUsers[0],
    status: 'Todo',
    priority: 'Medium',
    dueDate: new Date(now + 7 * day).toISOString(),
    createdAt: new Date(now - 3 * day).toISOString(),
    updatedAt: new Date(now - 3 * day).toISOString(),
  },
  {
    _id: 't6',
    title: 'Audit color contrast & focus rings',
    description: 'Ensure WCAG AA compliance across all buttons, badges, and form inputs.',
    project: { _id: 'p3', name: 'Q4 Design System Refresh' },
    assignedTo: mockUsers[2],
    createdBy: mockUsers[2],
    status: 'Done',
    priority: 'Low',
    dueDate: new Date(now - 4 * day).toISOString(),
    createdAt: new Date(now - 12 * day).toISOString(),
    updatedAt: new Date(now - 3 * day).toISOString(),
  },
];

export const initialComments = [
  {
    _id: 'c1',
    task: 't2',
    author: mockUsers[1],
    content: 'Using @dnd-kit/core so touch and keyboard navigation work out of the box.',
    createdAt: new Date(now - 12 * 3600000).toISOString(),
  },
  {
    _id: 'c2',
    task: 't2',
    author: mockUsers[0],
    content: 'Great call! Make sure we also keep a quick status dropdown on each card.',
    createdAt: new Date(now - 6 * 3600000).toISOString(),
  },
];

export const initialActivities = [
  {
    _id: 'a1',
    project: { _id: 'p1', name: 'SprintFlow SaaS Launch' },
    user: mockUsers[1],
    action: 'COMMENT_ADDED',
    description: 'Commented on "Build Kanban drag-and-drop board"',
    relatedTask: { _id: 't2', title: 'Build Kanban drag-and-drop board' },
    createdAt: new Date(now - 6 * 3600000).toISOString(),
  },
  {
    _id: 'a2',
    project: { _id: 'p1', name: 'SprintFlow SaaS Launch' },
    user: mockUsers[1],
    action: 'TASK_STATUS_CHANGED',
    description: 'Moved "Build Kanban drag-and-drop board" to In Progress',
    relatedTask: { _id: 't2', title: 'Build Kanban drag-and-drop board' },
    createdAt: new Date(now - 18 * 3600000).toISOString(),
  },
  {
    _id: 'a3',
    project: { _id: 'p3', name: 'Q4 Design System Refresh' },
    user: mockUsers[2],
    action: 'TASK_STATUS_CHANGED',
    description: 'Marked "Audit color contrast & focus rings" as Done',
    relatedTask: { _id: 't6', title: 'Audit color contrast & focus rings' },
    createdAt: new Date(now - 3 * day).toISOString(),
  },
  {
    _id: 'a4',
    project: { _id: 'p2', name: 'Customer Onboarding Portal' },
    user: mockUsers[0],
    action: 'PROJECT_CREATED',
    description: 'Created project "Customer Onboarding Portal"',
    relatedTask: null,
    createdAt: new Date(now - 7 * day).toISOString(),
  },
];

// Mutable in-memory store for Phase 2 interactivity
export const mockStore = {
  users: [...mockUsers],
  projects: [...initialProjects],
  tasks: [...initialTasks],
  comments: [...initialComments],
  activities: [...initialActivities],
};

export const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));
