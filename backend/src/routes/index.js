const express = require('express');
const { sendSuccess } = require('../utils/apiResponse');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const dashboardRoutes = require('./dashboard.routes');
const projectRoutes = require('./project.routes');
const taskRoutes = require('./task.routes');
const commentRoutes = require('./comment.routes');
const activityRoutes = require('./activity.routes');

const router = express.Router();

router.get('/health', (req, res) =>
  sendSuccess(res, {
    message: 'SprintFlow API is healthy',
    data: { status: 'ok', timestamp: new Date().toISOString() },
  })
);

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/projects', projectRoutes);
router.use('/tasks', taskRoutes);
router.use('/comments', commentRoutes);
router.use('/activities', activityRoutes);

module.exports = router;
