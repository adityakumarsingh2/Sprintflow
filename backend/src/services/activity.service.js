const Activity = require('../models/Activity');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');

async function logActivity({ project, user, action, description, relatedTask = null }) {
  return Activity.create({
    project,
    user,
    action,
    description,
    relatedTask,
  });
}

async function getProjectActivities(projectId, userId, limit = 20) {
  const project = await Project.findById(projectId);
  if (!project) throw new AppError('Project not found', 404);

  const hasAccess =
    project.owner.equals(userId) || project.members.some((m) => m.equals(userId));
  if (!hasAccess) throw new AppError('Not authorized to view project activities', 403);

  return Activity.find({ project: projectId })
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 20, 50))
    .populate('user', 'name email avatar')
    .populate('project', 'name')
    .populate('relatedTask', 'title');
}

async function getUserActivities(userId, limit = 10) {
  const accessibleProjects = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  }).select('_id');

  const projectIds = accessibleProjects.map((p) => p._id);

  return Activity.find({ project: { $in: projectIds } })
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 10, 50))
    .populate('user', 'name email avatar')
    .populate('project', 'name')
    .populate('relatedTask', 'title');
}

module.exports = {
  logActivity,
  getProjectActivities,
  getUserActivities,
};
