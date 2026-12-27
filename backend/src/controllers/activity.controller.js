const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const activityService = require('../services/activity.service');

const getUserActivities = asyncHandler(async (req, res) => {
  const activities = await activityService.getUserActivities(
    req.user._id,
    req.query.limit
  );
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Activities retrieved',
    data: activities,
  });
});

const getProjectActivities = asyncHandler(async (req, res) => {
  const activities = await activityService.getProjectActivities(
    req.params.projectId,
    req.user._id,
    req.query.limit
  );
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Project activities retrieved',
    data: activities,
  });
});

module.exports = { getUserActivities, getProjectActivities };
