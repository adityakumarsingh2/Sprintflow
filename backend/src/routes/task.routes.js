const express = require('express');
const taskController = require('../controllers/task.controller');
const commentController = require('../controllers/comment.controller');
const validate = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');
const {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} = require('../validators/task.validator');
const { createCommentSchema } = require('../validators/comment.validator');

const router = express.Router();

router.use(protect);

router.get('/', taskController.getAll);
router.post('/', validate(createTaskSchema), taskController.create);
router.get('/:id', taskController.getById);
router.patch('/:id', validate(updateTaskSchema), taskController.update);
router.patch(
  '/:id/status',
  validate(updateTaskStatusSchema),
  taskController.updateStatus
);
router.delete('/:id', taskController.remove);

router.get('/:taskId/comments', commentController.getByTask);
router.post(
  '/:taskId/comments',
  validate(createCommentSchema),
  commentController.create
);

module.exports = router;
