import apiClient from './apiClient';

export const dashboardService = {
  async getStats() {
    const res = await apiClient.get('/dashboard/stats');
    return res.data.data;
  },
};
