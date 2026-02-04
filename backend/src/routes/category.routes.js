const { Router } = require('express');
const { body } = require('express-validator');
const {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/category.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validator.middleware');

const router = Router();

// Public routes
router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);

// Admin routes
router.post(
  '/',
  authenticate,
  requireAdmin,
  validate([
    body('name')
      .trim()
      .notEmpty()
      .isLength({ max: 50 })
      .withMessage('Name is required and cannot exceed 50 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Description cannot exceed 200 characters'),
  ]),
  createCategory
);

router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validate([
    body('name')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('Name cannot exceed 50 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Description cannot exceed 200 characters'),
  ]),
  updateCategory
);

router.delete('/:id', authenticate, requireAdmin, deleteCategory);

module.exports = router;
