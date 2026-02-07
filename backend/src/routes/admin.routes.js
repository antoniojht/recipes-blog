const { Router } = require('express');
const { body } = require('express-validator');
const {
  getDashboard,
  getUsers,
  updateUserStatus,
  updateUserRole,
  getPendingBlogs,
  approveBlog,
  rejectBlog,
  getAllBlogs,
  deleteBlog,
  getReports,
  updateReport,
  createReport,
} = require('../controllers/admin.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validator.middleware');
const containerMiddleware = require('../infrastructure/http/middleware/container.middleware');

const router = Router();

// Create report (any authenticated user)
router.post(
  '/reports',
  authenticate,
  validate([
    body('targetType')
      .isIn(['blog', 'comment', 'user'])
      .withMessage('Target type must be blog, comment, or user'),
    body('targetId').notEmpty().withMessage('Target ID is required'),
    body('reason')
      .isIn(['spam', 'inappropriate', 'harassment', 'copyright', 'other'])
      .withMessage('Valid reason is required'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Description cannot exceed 500 characters'),
  ]),
  createReport
);

// All other routes require admin
router.use(authenticate, requireAdmin);

// Dashboard
router.get('/dashboard', getDashboard);

// User management
router.get('/users', getUsers);
router.put(
  '/users/:id/status',
  containerMiddleware,
  validate([
    body('status')
      .isIn(['active', 'banned', 'suspended'])
      .withMessage('Status must be active, banned, or suspended'),
  ]),
  updateUserStatus
);
router.put(
  '/users/:id/role',
  validate([
    body('role').isIn(['admin', 'user']).withMessage('Role must be admin or user'),
  ]),
  updateUserRole
);

// Blog management
router.get('/blogs', getAllBlogs);
router.get('/blogs/pending', getPendingBlogs);
router.put('/blogs/:id/approve', approveBlog);
router.put(
  '/blogs/:id/reject',
  validate([
    body('reason')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Reason cannot exceed 500 characters'),
  ]),
  rejectBlog
);
router.delete('/blogs/:id', deleteBlog);

// Report management
router.get('/reports', getReports);
router.put(
  '/reports/:id',
  validate([
    body('status')
      .isIn(['reviewed', 'resolved', 'dismissed'])
      .withMessage('Status must be reviewed, resolved, or dismissed'),
    body('reviewNotes')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Review notes cannot exceed 500 characters'),
  ]),
  updateReport
);

module.exports = router;
