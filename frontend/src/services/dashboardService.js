import { mockStore, delay } from '@/data/mockData';
import { isTaskOverdue } from '@/lib/utils';

export const dashboardService = {
  async getStats() {
    await delay(250);
    const projects = mockStore.projects;
    const tasks = mockStore.tasks;

    const totalProjects = projects.length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'Done').length;
    const pendingTasks = tasks.filter((t) => t.status === 'Todo').length;
    const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
    const overdueTasks = tasks.filter((t) => isTaskOverdue(t)).length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const tasksByPriority = {
      Low: tasks.filter((t) => t.priority === 'Low').length,
      Medium: tasks.filter((t) => t.priority === 'Medium').length,
      High: tasks.filter((t) => t.priority === 'High').length,
    };

    const recentProjects = projects.slice(0, 5).map((p) => {
      const pTasks = tasks.filter((t) => t.project?._id === p._id);
      const pDone = pTasks.filter((t) => t.status === 'Done').length;
      return {
        ...p,
        taskCount: pTasks.length,
        completedTaskCount: pDone,
        progress: pTasks.length > 0 ? Math.round((pDone / pTasks.length) * 100) : 0,
      };
    });

    const recentActivities = [...mockStore.activities]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    return {
      totalProjects,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      overdueTasks,
      completionRate,
      tasksByPriority,
      recentProjects,
      recentActivities,
    };
  },
};
