import { mockStore, delay } from '@/data/mockData';

export const activityService = {
  async getAll(limit = 15) {
    await delay(150);
    return [...mockStore.activities]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  },

  async getByProject(projectId, limit = 20) {
    await delay(150);
    return mockStore.activities
      .filter((a) => a.project?._id === projectId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  },
};
