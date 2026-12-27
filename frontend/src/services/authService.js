import apiClient from './apiClient';

export const authService = {
  async login({ email, password }) {
    const res = await apiClient.post('/auth/login', { email, password });
    return res.data.data;
  },

  async register({ name, email, password }) {
    const res = await apiClient.post('/auth/register', { name, email, password });
    return res.data.data;
  },

  async getMe() {
    const res = await apiClient.get('/auth/me');
    return res.data.data.user;
  },

  async updateProfile(payload) {
    const res = await apiClient.patch('/users/profile', payload);
    return res.data.data.user;
  },

  async searchUsers(query = '') {
    const res = await apiClient.get('/users/search', { params: { q: query } });
    return res.data.data;
  },

  async logout() {
    const res = await apiClient.post('/auth/logout');
    return res.data;
  },
};
