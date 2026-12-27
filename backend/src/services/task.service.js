const Task = require('../models/Task');
const Project = require('../models/Project');
const Comment = require('../models/Comment');
const AppError = require('../utils/AppError');
const { verifyProjectAccess, isProjectMemberOrOwner } = require('./project.service');
const { logActivity } = require('./activity.service');

async function getTasks(userId, query = {}) {
  const {
    projectId,
    status,
    priority,
    search,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 50,
  } = query;

  let projectFilter;
  if (projectId && projectId !== 'all') {
    await verifyProjectAccess(projectId, userId);
    projectFilter = projectId;
  } else {
    const accessibleProjects = await Project.find({
      $or: [{ owner: userId }, { members: userId }],
    }).select('_id');
    projectFilter = { $in: accessibleProjects.map((p) => p._id) };
  }

  const filter = { project: projectFilter };
  if (status && status !== 'all') filter.status = status;
  if (priority && priority !== 'all') filter.priority = priority;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const sortOrder = order === 'asc' ? 1 : -1;
  const allowedSorts = ['createdAt', 'dueDate', 'priority'];
  const sortField = allowedSorts.includes(sortBy) ? sortBy : 'createdAt';

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('project', 'name')
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email'),
    Task.countDocuments(filter),
  ]);

  return {
    tasks,
    meta: { page: pageNum, limit: limitNum, total },
  };
}

async function createTask(userId, payload) {
  const project = await verifyProjectAccess(payload.project, userId);

  if (payload.assignedTo) {
    const isValidAssignee = isProjectMemberOrOwner(project, payload.assignedTo);
    if (!isValidAssignee) {
      throw new AppError(
        'Assigned user must be the project owner or a project member',
        400
      );
    }
  }

  const task = await Task.create({
    ...payload,
    dueDate: payload.dueDate || null,
    assignedTo: payload.assignedTo || null,
    createdBy: userId,
  });

  await logActivity({
    project: project._id,
    user: userId,
    action: 'TASK_CREATED',
    description: `Created task "${task.title}"`,
    relatedTask: task._id,
  });

  return Task.findById(task._id)
    .populate('project', 'name')
    .populate('assignedTo', 'name email avatar')
    .populate('createdBy', 'name email');
}

async function getTaskById(taskId, userId) {
  const task = await Task.findById(taskId)
    .populate('project', 'name owner members')
    .populate('assignedTo', 'name email avatar')
    .populate('createdBy', 'name email');

  if (!task) throw new AppError('Task not found', 404);
  await verifyProjectAccess(task.project._id, userId);
  return task;
}

async function updateTask(taskId, userId, payload) {
  const task = await Task.findById(taskId);
  if (!task) throw new AppError('Task not found', 404);

  const project = await verifyProjectAccess(task.project, userId);

  if (payload.assignedTo) {
    const isValidAssignee = isProjectMemberOrOwner(project, payload.assignedTo);
    if (!isValidAssignee) {
      throw new AppError(
        'Assigned user must be the project owner or a project member',
        400
      );
    }
  }

  const previousStatus = task.status;

  if (payload.title !== undefined) task.title = payload.title;
  if (payload.description !== undefined) task.description = payload.description;
  if (payload.assignedTo !== undefined) task.assignedTo = payload.assignedTo || null;
  if (payload.status !== undefined) task.status = payload.status;
  if (payload.priority !== undefined) task.priority = payload.priority;
  if (payload.dueDate !== undefined) task.dueDate = payload.dueDate || null;

  await task.save();

  const statusChanged = payload.status && payload.status !== previousStatus;
  await logActivity({
    project: project._id,
    user: userId,
    action: statusChanged ? 'TASK_STATUS_CHANGED' : 'TASK_UPDATED',
    description: statusChanged
      ? `Moved "${task.title}" to ${task.status}`
      : `Updated task "${task.title}"`,
    relatedTask: task._id,
  });

  return Task.findById(task._id)
    .populate('project', 'name')
    .populate('assignedTo', 'name email avatar')
    .populate('createdBy', 'name email');
}

async function deleteTask(taskId, userId) {
  const task = await Task.findById(taskId);
  if (!task) throw new AppError('Task not found', 404);

  await verifyProjectAccess(task.project, userId);

  await Comment.deleteMany({ task: task._id });
  await task.deleteOne();

  await logActivity({
    project: task.project,
    user: userId,
    action: 'TASK_DELETED',
    description: `Deleted task "${task.title}"`,
  });
}

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
};
