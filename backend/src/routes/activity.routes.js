const express = require('express');
const activityController = require('../controllers/activity.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);
router.get('/', activityController.getUserActivities);

module.exports = router;
