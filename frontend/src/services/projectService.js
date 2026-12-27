import { mockStore, delay } from '@/data/mockData';

function enrichProject(project) {
  const pTasks = mockStore.tasks.filter((t) => t.project?._id === project._id);
  const completedTaskCount = pTasks.filter((t) => t.status === 'Done').length;
  return {
    ...project,
    taskCount: pTasks.length,
    completedTaskCount,
    progress: pTasks.length > 0 ? Math.round((completedTaskCount / pTasks.length) * 100) : 0,
  };
}

function getCurrentUser() {
  const saved = localStorage.getItem('sprintflow_user');
  return saved ? JSON.parse(saved) : mockStore.users[0];
}

export const projectService = {
  async getAll({ status, search } = {}) {
    await delay(200);
    let list = mockStore.projects.map(enrichProject);
    if (status && status !== 'All') {
      list = list.filter((p) => p.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q)
      );
    }
    return list;
  },

  async getById(id) {
    await delay(180);
    const project = mockStore.projects.find((p) => p._id === id);
    if (!project) throw new Error('Project not found');
    return enrichProject(project);
  },

  async create(payload) {
    await delay(250);
    const user = getCurrentUser();
    const newProject = {
      _id: `p${Date.now()}`,
      name: payload.name,
      description: payload.description || '',
      deadline: payload.deadline || null,
      status: payload.status || 'Active',
      owner: user,
      members: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockStore.projects.unshift(newProject);
    mockStore.activities.unshift({
      _id: `a${Date.now()}`,
      project: { _id: newProject._id, name: newProject.name },
      user,
      action: 'PROJECT_CREATED',
      description: `Created project "${newProject.name}"`,
      relatedTask: null,
      createdAt: new Date().toISOString(),
    });
    return enrichProject(newProject);
  },

  async update(id, payload) {
    await delay(220);
    const idx = mockStore.projects.findIndex((p) => p._id === id);
    if (idx === -1) throw new Error('Project not found');
    const updated = {
      ...mockStore.projects[idx],
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    mockStore.projects[idx] = updated;
    mockStore.tasks.forEach((t) => {
      if (t.project?._id === id) t.project = { _id: id, name: updated.name };
    });
    mockStore.activities.unshift({
      _id: `a${Date.now()}`,
      project: { _id: updated._id, name: updated.name },
      user: getCurrentUser(),
      action: 'PROJECT_UPDATED',
      description: `Updated project "${updated.name}"`,
      relatedTask: null,
      createdAt: new Date().toISOString(),
    });
    return enrichProject(updated);
  },

  async remove(id) {
    await delay(250);
    const taskIds = mockStore.tasks
      .filter((t) => t.project?._id === id)
      .map((t) => t._id);
    mockStore.comments = mockStore.comments.filter((c) => !taskIds.includes(c.task));
    mockStore.tasks = mockStore.tasks.filter((t) => t.project?._id !== id);
    mockStore.activities = mockStore.activities.filter((a) => a.project?._id !== id);
    mockStore.projects = mockStore.projects.filter((p) => p._id !== id);
    return { success: true };
  },

  async addMember(projectId, userIdOrEmail) {
    await delay(200);
    const project = mockStore.projects.find((p) => p._id === projectId);
    if (!project) throw new Error('Project not found');
    const userToAdd = mockStore.users.find(
      (u) =>
        u._id === userIdOrEmail ||
        u.email.toLowerCase() === String(userIdOrEmail).toLowerCase()
    );
    if (!userToAdd) throw new Error('User not found');
    if (
      project.owner._id === userToAdd._id ||
      project.members.some((m) => m._id === userToAdd._id)
    ) {
      throw new Error('User is already part of this project');
    }
    project.members.push(userToAdd);
    mockStore.activities.unshift({
      _id: `a${Date.now()}`,
      project: { _id: project._id, name: project.name },
      user: getCurrentUser(),
      action: 'MEMBER_ADDED',
      description: `Added ${userToAdd.name} to project`,
      relatedTask: null,
      createdAt: new Date().toISOString(),
    });
    return enrichProject(project);
  },

  async removeMember(projectId, userId) {
    await delay(200);
    const project = mockStore.projects.find((p) => p._id === projectId);
    if (!project) throw new Error('Project not found');
    const removed = project.members.find((m) => m._id === userId);
    project.members = project.members.filter((m) => m._id !== userId);
    mockStore.tasks.forEach((t) => {
      if (t.project?._id === projectId && t.assignedTo?._id === userId) {
        t.assignedTo = null;
      }
    });
    if (removed) {
      mockStore.activities.unshift({
        _id: `a${Date.now()}`,
        project: { _id: project._id, name: project.name },
        user: getCurrentUser(),
        action: 'MEMBER_REMOVED',
        description: `Removed ${removed.name} from project`,
        relatedTask: null,
        createdAt: new Date().toISOString(),
      });
    }
    return enrichProject(project);
  },
};
