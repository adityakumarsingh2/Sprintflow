const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const projectService = require('../services/project.service');

const getAll = asyncHandler(async (req, res) => {
  const projects = await projectService.getProjects(req.user._id, req.query);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Projects retrieved',
    data: projects,
  });
});

const create = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.user._id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Project created successfully',
    data: project,
  });
});

const getById = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.params.id, req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Project retrieved',
    data: project,
  });
});

const update = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(
    req.params.id,
    req.user._id,
    req.body
  );
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Project updated successfully',
    data: project,
  });
});

const remove = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.params.id, req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Project deleted successfully',
  });
});

const addMember = asyncHandler(async (req, res) => {
  const project = await projectService.addMember(
    req.params.id,
    req.user._id,
    req.body
  );
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Member added successfully',
    data: project,
  });
});

const removeMember = asyncHandler(async (req, res) => {
  const project = await projectService.removeMember(
    req.params.id,
    req.user._id,
    req.params.userId
  );
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Member removed successfully',
    data: project,
  });
});

module.exports = {
  getAll,
  create,
  getById,
  update,
  remove,
  addMember,
  removeMember,
};
