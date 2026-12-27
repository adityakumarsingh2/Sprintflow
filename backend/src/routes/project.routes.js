const express = require('express');
const projectController = require('../controllers/project.controller');
const activityController = require('../controllers/activity.controller');
const validate = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');
const {
  createProjectSchema,
  updateProjectSchema,
  addMemberSchema,
} = require('../validators/project.validator');

const router = express.Router();

router.use(protect);

router.get('/', projectController.getAll);
router.post('/', validate(createProjectSchema), projectController.create);
router.get('/:id', projectController.getById);
router.patch('/:id', validate(updateProjectSchema), projectController.update);
router.delete('/:id', projectController.remove);

router.post('/:id/members', validate(addMemberSchema), projectController.addMember);
router.delete('/:id/members/:userId', projectController.removeMember);

router.get('/:projectId/activities', activityController.getProjectActivities);

module.exports = router;
