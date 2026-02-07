const { Router } = require('express');
const { body } = require('express-validator');
const {
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
  likeBlog,
  favoriteBlog,
  getFeed,
  getMyBlogs,
  getFavorites,
} = require('../controllers/blog.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validator.middleware');
const containerMiddleware = require('../infrastructure/http/middleware/container.middleware');

const router = Router();

// Apply container middleware to all routes
router.use(containerMiddleware);

// Public routes
router.get('/', getBlogs);
router.get('/slug/:slug', optionalAuth, getBlogBySlug);

// Protected routes
router.get('/feed', authenticate, getFeed);
router.get('/my', authenticate, getMyBlogs);
router.get('/favorites', authenticate, getFavorites);

router.post(
  '/',
  authenticate,
  validate([
    body('title')
      .trim()
      .notEmpty()
      .isLength({ max: 200 })
      .withMessage('Title is required and cannot exceed 200 characters'),
    body('content').notEmpty().withMessage('Content is required'),
    body('recipe.prepTime')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Prep time must be a positive number'),
    body('recipe.cookTime')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Cook time must be a positive number'),
    body('recipe.servings')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Servings must be at least 1'),
    body('recipe.difficulty')
      .optional()
      .isIn(['easy', 'medium', 'hard'])
      .withMessage('Difficulty must be easy, medium, or hard'),
    body('status')
      .optional()
      .isIn(['draft', 'pending'])
      .withMessage('Status must be draft or pending'),
  ]),
  createBlog
);

router.put(
  '/:id',
  authenticate,
  validate([
    body('title')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Title cannot exceed 200 characters'),
    body('recipe.prepTime')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Prep time must be a positive number'),
    body('recipe.cookTime')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Cook time must be a positive number'),
  ]),
  updateBlog
);

router.delete('/:id', authenticate, deleteBlog);

router.post('/:id/like', authenticate, likeBlog);
router.post('/:id/favorite', authenticate, favoriteBlog);

module.exports = router;
