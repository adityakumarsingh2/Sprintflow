import { mockStore, delay } from '@/data/mockData';

function getCurrentUser() {
  const saved = localStorage.getItem('sprintflow_user');
  return saved ? JSON.parse(saved) : mockStore.users[0];
}

export const commentService = {
  async getByTask(taskId) {
    await delay(150);
    return mockStore.comments
      .filter((c) => c.task === taskId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  },

  async create(taskId, content) {
    await delay(200);
    const user = getCurrentUser();
    const task = mockStore.tasks.find((t) => t._id === taskId);
    if (!task) throw new Error('Task not found');
    const newComment = {
      _id: `c${Date.now()}`,
      task: taskId,
      author: user,
      content,
      createdAt: new Date().toISOString(),
    };
    mockStore.comments.push(newComment);
    mockStore.activities.unshift({
      _id: `a${Date.now()}`,
      project: task.project,
      user,
      action: 'COMMENT_ADDED',
      description: `Commented on "${task.title}"`,
      relatedTask: { _id: task._id, title: task.title },
      createdAt: new Date().toISOString(),
    });
    return newComment;
  },

  async remove(commentId) {
    await delay(150);
    mockStore.comments = mockStore.comments.filter((c) => c._id !== commentId);
    return { success: true };
  },
};
