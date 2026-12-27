const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const commentService = require('../services/comment.service');

const getByTask = asyncHandler(async (req, res) => {
  const comments = await commentService.getCommentsByTask(
    req.params.taskId,
    req.user._id
  );
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Comments retrieved',
    data: comments,
  });
});

const create = asyncHandler(async (req, res) => {
  const comment = await commentService.createComment(
    req.params.taskId,
    req.user._id,
    req.body.content
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Comment added',
    data: comment,
  });
});

const remove = asyncHandler(async (req, res) => {
  await commentService.deleteComment(req.params.id, req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Comment deleted',
  });
});

module.exports = { getByTask, create, remove };
