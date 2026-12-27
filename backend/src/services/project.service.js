const Project = require('../models/Project');
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const Activity = require('../models/Activity');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { logActivity } = require('./activity.service');

function isProjectMemberOrOwner(project, userId) {
  return (
    project.owner.equals(userId) ||
    project.members.some((m) => m.equals(userId))
  );
}

async function verifyProjectAccess(projectId, userId) {
  const project = await Project.findById(projectId);
  if (!project) throw new AppError('Project not found', 404);
  if (!isProjectMemberOrOwner(project, userId)) {
    throw new AppError('Not authorized to access this project', 403);
  }
  return project;
}

async function verifyProjectOwner(projectId, userId) {
  const project = await Project.findById(projectId);
  if (!project) throw new AppError('Project not found', 404);
  if (!project.owner.equals(userId)) {
    throw new AppError('Only the project owner can perform this action', 403);
  }
  return project;
}

async function enrichProjectsWithProgress(projects) {
  if (!projects.length) return [];
  const projectIds = projects.map((p) => p._id);

  const taskStats = await Task.aggregate([
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: '$project',
        taskCount: { $sum: 1 },
        completedTaskCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Done'] }, 1, 0] },
        },
      },
    },
  ]);

  const statsMap = new Map(taskStats.map((s) => [String(s._id), s]));

  return projects.map((p) => {
    const obj = p.toObject ? p.toObject() : p;
    const stats = statsMap.get(String(obj._id)) || {
      taskCount: 0,
      completedTaskCount: 0,
    };
    const progress =
      stats.taskCount > 0
        ? Math.round((stats.completedTaskCount / stats.taskCount) * 100)
        : 0;
    return {
      ...obj,
      taskCount: stats.taskCount,
      completedTaskCount: stats.completedTaskCount,
      progress,
    };
  });
}

async function getProjects(userId, { status, search } = {}) {
  const filter = {
    $or: [{ owner: userId }, { members: userId }],
  };
  if (status && status !== 'All') {
    filter.status = status;
  }
  if (search) {
    filter.$and = [
      {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ],
      },
    ];
  }

  const projects = await Project.find(filter)
    .sort({ updatedAt: -1 })
    .populate('owner', 'name email avatar')
    .populate('members', 'name email avatar');

  return enrichProjectsWithProgress(projects);
}

async function createProject(userId, payload) {
  const project = await Project.create({
    ...payload,
    deadline: payload.deadline || null,
    owner: userId,
    members: [],
  });

  await logActivity({
    project: project._id,
    user: userId,
    action: 'PROJECT_CREATED',
    description: `Created project "${project.name}"`,
  });

  const populated = await Project.findById(project._id)
    .populate('owner', 'name email avatar')
    .populate('members', 'name email avatar');

  const [enriched] = await enrichProjectsWithProgress([populated]);
  return enriched;
}

async function getProjectById(projectId, userId) {
  const project = await Project.findById(projectId)
    .populate('owner', 'name email avatar')
    .populate('members', 'name email avatar');

  if (!project) throw new AppError('Project not found', 404);

  const hasAccess =
    project.owner._id.equals(userId) ||
    project.members.some((m) => m._id.equals(userId));
  if (!hasAccess) {
    throw new AppError('Not authorized to access this project', 403);
  }

  const [enriched] = await enrichProjectsWithProgress([project]);
  return enriched;
}

async function updateProject(projectId, userId, payload) {
  const project = await verifyProjectOwner(projectId, userId);

  if (payload.name !== undefined) project.name = payload.name;
  if (payload.description !== undefined) project.description = payload.description;
  if (payload.deadline !== undefined) project.deadline = payload.deadline || null;
  if (payload.status !== undefined) project.status = payload.status;

  await project.save();

  await logActivity({
    project: project._id,
    user: userId,
    action: 'PROJECT_UPDATED',
    description: `Updated project "${project.name}"`,
  });

  return getProjectById(project._id, userId);
}

async function deleteProject(projectId, userId) {
  const project = await verifyProjectOwner(projectId, userId);

  const projectTasks = await Task.find({ project: project._id }).select('_id');
  const taskIds = projectTasks.map((t) => t._id);

  await Promise.all([
    Comment.deleteMany({ task: { $in: taskIds } }),
    Task.deleteMany({ project: project._id }),
    Activity.deleteMany({ project: project._id }),
  ]);

  await project.deleteOne();
}

async function addMember(projectId, userId, { userId: targetUserId, email }) {
  const project = await verifyProjectOwner(projectId, userId);

  const targetUser = targetUserId
    ? await User.findById(targetUserId)
    : await User.findOne({ email: email.toLowerCase() });

  if (!targetUser) throw new AppError('User not found', 404);

  if (
    project.owner.equals(targetUser._id) ||
    project.members.some((m) => m.equals(targetUser._id))
  ) {
    throw new AppError('User is already part of this project', 400);
  }

  project.members.push(targetUser._id);
  await project.save();

  await logActivity({
    project: project._id,
    user: userId,
    action: 'MEMBER_ADDED',
    description: `Added ${targetUser.name} to project`,
  });

  return getProjectById(project._id, userId);
}

async function removeMember(projectId, userId, memberId) {
  const project = await verifyProjectOwner(projectId, userId);

  const exists = project.members.some((m) => m.equals(memberId));
  if (!exists) throw new AppError('User is not a member of this project', 404);

  const removedUser = await User.findById(memberId).select('name');
  project.members = project.members.filter((m) => !m.equals(memberId));
  await project.save();

  // Unassign any tasks in this project assigned to the removed member
  await Task.updateMany(
    { project: project._id, assignedTo: memberId },
    { $set: { assignedTo: null } }
  );

  await logActivity({
    project: project._id,
    user: userId,
    action: 'MEMBER_REMOVED',
    description: `Removed ${removedUser?.name || 'member'} from project`,
  });

  return getProjectById(project._id, userId);
}

module.exports = {
  isProjectMemberOrOwner,
  verifyProjectAccess,
  verifyProjectOwner,
  enrichProjectsWithProgress,
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};
