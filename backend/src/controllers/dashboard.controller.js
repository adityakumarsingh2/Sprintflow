const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const dashboardService = require('../services/dashboard.service');

const getStats = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getDashboardStats(req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Dashboard statistics retrieved',
    data: stats,
  });
});

module.exports = { getStats };
