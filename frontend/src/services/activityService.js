import apiClient from './apiClient';

export const activityService = {
  async getAll(limit = 15) {
    const res = await apiClient.get('/activities', { params: { limit } });
    return res.data.data;
  },

  async getByProject(projectId, limit = 20) {
    const res = await apiClient.get(`/projects/${projectId}/activities`, {
      params: { limit },
    });
    return res.data.data;
  },
};
