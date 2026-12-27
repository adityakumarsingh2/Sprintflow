import { mockStore, delay } from '@/data/mockData';

// Phase 2 mock auth service (swapped to apiClient in Phase 3)
export const authService = {
  async login({ email, password }) {
    await delay(300);
    if (!password) throw new Error('Password is required');
    const existing = mockStore.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    const user = existing || mockStore.users[0];
    if (existing && password === 'wrongpass') {
      throw new Error('Invalid email or password');
    }
    const token = `mock-jwt-${user._id}-${Date.now()}`;
    return { token, user };
  },

  async register({ name, email, password }) {
    await delay(350);
    const exists = mockStore.users.some(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (exists) {
      throw new Error('Email is already registered');
    }
    const newUser = {
      _id: `u${Date.now()}`,
      name,
      email: email.toLowerCase(),
      jobTitle: '',
      bio: '',
      avatar: '',
      createdAt: new Date().toISOString(),
    };
    mockStore.users.push(newUser);
    const token = `mock-jwt-${newUser._id}-${Date.now()}`;
    return { token, user: newUser };
  },

  async getMe() {
    await delay(150);
    const saved = localStorage.getItem('sprintflow_user');
    if (!saved) throw new Error('Not authenticated');
    return JSON.parse(saved);
  },

  async updateProfile(payload) {
    await delay(250);
    const saved = localStorage.getItem('sprintflow_user');
    const current = saved ? JSON.parse(saved) : mockStore.users[0];
    const updated = { ...current, ...payload };
    const idx = mockStore.users.findIndex((u) => u._id === current._id);
    if (idx !== -1) mockStore.users[idx] = updated;
    localStorage.setItem('sprintflow_user', JSON.stringify(updated));
    return updated;
  },

  async searchUsers(query = '') {
    await delay(150);
    const q = query.trim().toLowerCase();
    if (!q) return mockStore.users;
    return mockStore.users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  },

  async logout() {
    await delay(100);
    return { success: true };
  },
};
