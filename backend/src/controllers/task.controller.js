const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const taskService = require('../services/task.service');

const getAll = asyncHandler(async (req, res) => {
  const { tasks, meta } = await taskService.getTasks(req.user._id, req.query);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Tasks retrieved',
    data: tasks,
    meta,
  });
});

const create = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user._id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Task created successfully',
    data: task,
  });
});

const getById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Task retrieved',
    data: task,
  });
});

const update = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.user._id, req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Task updated successfully',
    data: task,
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.user._id, {
    status: req.body.status,
  });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Task status updated',
    data: task,
  });
});

const remove = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.params.id, req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Task deleted successfully',
  });
});

module.exports = { getAll, create, getById, update, updateStatus, remove };
