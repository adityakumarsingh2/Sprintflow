import { mockStore, delay } from '@/data/mockData';

function getCurrentUser() {
  const saved = localStorage.getItem('sprintflow_user');
  return saved ? JSON.parse(saved) : mockStore.users[0];
}

const PRIORITY_WEIGHT = { High: 3, Medium: 2, Low: 1 };

export const taskService = {
  async getAll({
    projectId,
    status,
    priority,
    search,
    sortBy = 'createdAt',
    order = 'desc',
  } = {}) {
    await delay(200);
    let list = [...mockStore.tasks];

    if (projectId && projectId !== 'all') {
      list = list.filter((t) => t.project?._id === projectId);
    }
    if (status && status !== 'all') {
      list = list.filter((t) => t.status === status);
    }
    if (priority && priority !== 'all') {
      list = list.filter((t) => t.priority === priority);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'priority') {
        cmp = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      } else if (sortBy === 'dueDate') {
        const da = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
        cmp = da - db;
      } else {
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return order === 'asc' ? cmp : -cmp;
    });

    return list;
  },

  async create(payload) {
    await delay(250);
    const user = getCurrentUser();
    const project = mockStore.projects.find((p) => p._id === payload.project);
    if (!project) throw new Error('Selected project not found');
    const assignedUser = payload.assignedTo
      ? mockStore.users.find((u) => u._id === payload.assignedTo) || null
      : null;

    const newTask = {
      _id: `t${Date.now()}`,
      title: payload.title,
      description: payload.description || '',
      project: { _id: project._id, name: project.name },
      assignedTo: assignedUser,
      createdBy: user,
      status: payload.status || 'Todo',
      priority: payload.priority || 'Medium',
      dueDate: payload.dueDate || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockStore.tasks.unshift(newTask);
    mockStore.activities.unshift({
      _id: `a${Date.now()}`,
      project: { _id: project._id, name: project.name },
      user,
      action: 'TASK_CREATED',
      description: `Created task "${newTask.title}"`,
      relatedTask: { _id: newTask._id, title: newTask.title },
      createdAt: new Date().toISOString(),
    });
    return newTask;
  },

  async update(id, payload) {
    await delay(200);
    const idx = mockStore.tasks.findIndex((t) => t._id === id);
    if (idx === -1) throw new Error('Task not found');
    const existing = mockStore.tasks[idx];

    const project = payload.project
      ? mockStore.projects.find((p) => p._id === payload.project) || existing.project
      : existing.project;

    const assignedTo =
      payload.assignedTo !== undefined
        ? mockStore.users.find((u) => u._id === payload.assignedTo) || null
        : existing.assignedTo;

    const statusChanged = payload.status && payload.status !== existing.status;

    const updated = {
      ...existing,
      ...payload,
      project: { _id: project._id, name: project.name },
      assignedTo,
      updatedAt: new Date().toISOString(),
    };
    mockStore.tasks[idx] = updated;

    mockStore.activities.unshift({
      _id: `a${Date.now()}`,
      project: { _id: project._id, name: project.name },
      user: getCurrentUser(),
      action: statusChanged ? 'TASK_STATUS_CHANGED' : 'TASK_UPDATED',
      description: statusChanged
        ? `Moved "${updated.title}" to ${updated.status}`
        : `Updated task "${updated.title}"`,
      relatedTask: { _id: updated._id, title: updated.title },
      createdAt: new Date().toISOString(),
    });

    return updated;
  },

  async updateStatus(id, status) {
    return this.update(id, { status });
  },

  async remove(id) {
    await delay(200);
    const task = mockStore.tasks.find((t) => t._id === id);
    if (!task) throw new Error('Task not found');
    mockStore.comments = mockStore.comments.filter((c) => c.task !== id);
    mockStore.tasks = mockStore.tasks.filter((t) => t._id !== id);
    mockStore.activities.unshift({
      _id: `a${Date.now()}`,
      project: task.project,
      user: getCurrentUser(),
      action: 'TASK_DELETED',
      description: `Deleted task "${task.title}"`,
      relatedTask: null,
      createdAt: new Date().toISOString(),
    });
    return { success: true };
  },
};
