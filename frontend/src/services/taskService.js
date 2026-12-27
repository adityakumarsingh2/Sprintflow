import apiClient from './apiClient';

export const taskService = {
  async getAll({
    projectId,
    status,
    priority,
    search,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 50,
  } = {}) {
    const params = { sortBy, order, page, limit };
    if (projectId && projectId !== 'all') params.projectId = projectId;
    if (status && status !== 'all') params.status = status;
    if (priority && priority !== 'all') params.priority = priority;
    if (search) params.search = search;

    const res = await apiClient.get('/tasks', { params });
    return res.data.data;
  },

  async create(payload) {
    const res = await apiClient.post('/tasks', payload);
    return res.data.data;
  },

  async update(id, payload) {
    const res = await apiClient.patch(`/tasks/${id}`, payload);
    return res.data.data;
  },

  async updateStatus(id, status) {
    const res = await apiClient.patch(`/tasks/${id}/status`, { status });
    return res.data.data;
  },

  async remove(id) {
    const res = await apiClient.delete(`/tasks/${id}`);
    return res.data;
  },
};
