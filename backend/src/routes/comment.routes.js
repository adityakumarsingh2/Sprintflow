const express = require('express');
const commentController = require('../controllers/comment.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);
router.delete('/:id', commentController.remove);

module.exports = router;
