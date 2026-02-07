const { Router } = require('express');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
} = require('../controllers/notification.controller');
const { authenticate } = require('../middleware/auth.middleware');
const containerMiddleware = require('../infrastructure/http/middleware/container.middleware');

const router = Router();

// Apply container middleware to all routes
router.use(containerMiddleware);

// All routes require authentication
router.use(authenticate);

router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.put('/read-all', markAllAsRead);
router.put('/:id/read', markAsRead);
router.delete('/:id', deleteNotification);

module.exports = router;
