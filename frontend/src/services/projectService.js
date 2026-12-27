import apiClient from './apiClient';

export const projectService = {
  async getAll({ status, search } = {}) {
    const params = {};
    if (status && status !== 'All') params.status = status;
    if (search) params.search = search;
    const res = await apiClient.get('/projects', { params });
    return res.data.data;
  },

  async getById(id) {
    const res = await apiClient.get(`/projects/${id}`);
    return res.data.data;
  },

  async create(payload) {
    const res = await apiClient.post('/projects', payload);
    return res.data.data;
  },

  async update(id, payload) {
    const res = await apiClient.patch(`/projects/${id}`, payload);
    return res.data.data;
  },

  async remove(id) {
    const res = await apiClient.delete(`/projects/${id}`);
    return res.data;
  },

  async addMember(projectId, userIdOrEmail) {
    const body = String(userIdOrEmail).includes('@')
      ? { email: userIdOrEmail }
      : { userId: userIdOrEmail };
    const res = await apiClient.post(`/projects/${projectId}/members`, body);
    return res.data.data;
  },

  async removeMember(projectId, userId) {
    const res = await apiClient.delete(`/projects/${projectId}/members/${userId}`);
    return res.data.data;
  },
};
