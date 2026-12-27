const Project = require('../models/Project');
const Task = require('../models/Task');
const { enrichProjectsWithProgress } = require('./project.service');
const { getUserActivities } = require('./activity.service');

async function getDashboardStats(userId) {
  const accessibleProjects = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  })
    .sort({ updatedAt: -1 })
    .populate('owner', 'name email avatar')
    .populate('members', 'name email avatar');

  const projectIds = accessibleProjects.map((p) => p._id);
  const totalProjects = accessibleProjects.length;

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const tasks = await Task.find({ project: { $in: projectIds } }).select(
    'status priority dueDate'
  );

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Done').length;
  const pendingTasks = tasks.filter((t) => t.status === 'Todo').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const overdueTasks = tasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'Done'
  ).length;

  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const tasksByPriority = {
    Low: tasks.filter((t) => t.priority === 'Low').length,
    Medium: tasks.filter((t) => t.priority === 'Medium').length,
    High: tasks.filter((t) => t.priority === 'High').length,
  };

  const recentProjects = await enrichProjectsWithProgress(
    accessibleProjects.slice(0, 5)
  );
  const recentActivities = await getUserActivities(userId, 10);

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
}

module.exports = { getDashboardStats };
