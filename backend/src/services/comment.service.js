const Comment = require('../models/Comment');
const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const { verifyProjectAccess } = require('./project.service');
const { logActivity } = require('./activity.service');

async function getCommentsByTask(taskId, userId) {
  const task = await Task.findById(taskId);
  if (!task) throw new AppError('Task not found', 404);
  await verifyProjectAccess(task.project, userId);

  return Comment.find({ task: taskId })
    .sort({ createdAt: 1 })
    .populate('author', 'name email avatar');
}

async function createComment(taskId, userId, content) {
  const task = await Task.findById(taskId);
  if (!task) throw new AppError('Task not found', 404);
  await verifyProjectAccess(task.project, userId);

  const comment = await Comment.create({
    task: taskId,
    author: userId,
    content,
  });

  await logActivity({
    project: task.project,
    user: userId,
    action: 'COMMENT_ADDED',
    description: `Commented on "${task.title}"`,
    relatedTask: task._id,
  });

  return Comment.findById(comment._id).populate('author', 'name email avatar');
}

async function deleteComment(commentId, userId) {
  const comment = await Comment.findById(commentId);
  if (!comment) throw new AppError('Comment not found', 404);

  const task = await Task.findById(comment.task);
  if (!task) throw new AppError('Associated task not found', 404);

  const project = await verifyProjectAccess(task.project, userId);
  const isAuthorOrOwner =
    comment.author.equals(userId) || project.owner.equals(userId);

  if (!isAuthorOrOwner) {
    throw new AppError('Not authorized to delete this comment', 403);
  }

  await comment.deleteOne();
}

module.exports = {
  getCommentsByTask,
  createComment,
  deleteComment,
};
