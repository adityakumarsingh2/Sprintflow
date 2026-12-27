import apiClient from './apiClient';

export const commentService = {
  async getByTask(taskId) {
    const res = await apiClient.get(`/tasks/${taskId}/comments`);
    return res.data.data;
  },

  async create(taskId, content) {
    const res = await apiClient.post(`/tasks/${taskId}/comments`, { content });
    return res.data.data;
  },

  async remove(commentId) {
    const res = await apiClient.delete(`/comments/${commentId}`);
    return res.data;
  },
};
