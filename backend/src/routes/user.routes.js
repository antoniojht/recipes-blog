const { Router } = require('express');
const { body } = require('express-validator');
const {
  getProfile,
  updateProfile,
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  getUserBlogs,
} = require('../controllers/user.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validator.middleware');

const router = Router();

// Public routes
router.get('/:username', optionalAuth, getProfile);
router.get('/:userId/followers', getFollowers);
router.get('/:userId/following', getFollowing);
router.get('/:userId/blogs', optionalAuth, getUserBlogs);

// Protected routes
router.put(
  '/profile',
  authenticate,
  validate([
    body('displayName')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Display name cannot exceed 100 characters'),
    body('bio')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Bio cannot exceed 500 characters'),
    body('location')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Location cannot exceed 100 characters'),
  ]),
  updateProfile
);

router.post('/:userId/follow', authenticate, followUser);
router.delete('/:userId/follow', authenticate, unfollowUser);

module.exports = router;
