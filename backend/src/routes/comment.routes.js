const { Router } = require('express');
const { body } = require('express-validator');
const {
  getComments,
  getReplies,
  createComment,
  replyToComment,
  deleteComment,
  likeComment,
} = require('../controllers/comment.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validator.middleware');
const { containerMiddleware } = require('../middleware/container.middleware');

const router = Router();

// Apply container middleware to all routes
router.use(containerMiddleware);

// Get comments for a blog
router.get('/blog/:blogId', optionalAuth, getComments);

// Get replies for a comment
router.get('/:commentId/replies', getReplies);

// Create comment on a blog
router.post(
  '/blog/:blogId',
  authenticate,
  validate([
    body('content')
      .trim()
      .notEmpty()
      .isLength({ max: 1000 })
      .withMessage('Comment is required and cannot exceed 1000 characters'),
  ]),
  createComment
);

// Reply to a comment
router.post(
  '/blog/:blogId/reply/:commentId',
  authenticate,
  validate([
    body('content')
      .trim()
      .notEmpty()
      .isLength({ max: 1000 })
      .withMessage('Reply is required and cannot exceed 1000 characters'),
  ]),
  replyToComment
);

// Delete a comment
router.delete('/:commentId', authenticate, deleteComment);

// Like/unlike a comment
router.post('/:commentId/like', authenticate, likeComment);

module.exports = router;
