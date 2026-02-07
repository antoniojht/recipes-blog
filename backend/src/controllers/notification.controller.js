/**
 * Notification Controller (Hexagonal Architecture)
 *
 * Thin HTTP adapter that delegates to use cases.
 */

/**
 * Get notifications for current user
 * GET /api/notifications
 */
exports.getNotifications = async (req, res, next) => {
  try {
    const getNotificationsUseCase = req.container.resolve('getNotificationsUseCase');
    const getUnreadCountUseCase = req.container.resolve('getUnreadCountUseCase');

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const unreadOnly = req.query.unread === 'true';

    const [result, unreadCountResult] = await Promise.all([
      getNotificationsUseCase.execute({
        userId: req.userId,
        page,
        limit,
        unreadOnly,
      }),
      getUnreadCountUseCase.execute({ userId: req.userId }),
    ]);

    res.json({
      notifications: result.notifications.map((n) => n.toPlainObject()),
      unreadCount: unreadCountResult.count,
      pagination: {
        page: result.page,
        limit,
        total: result.total,
        pages: result.totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark notification as read
 * PUT /api/notifications/:id/read
 */
exports.markAsRead = async (req, res, next) => {
  try {
    const markAsReadUseCase = req.container.resolve('markAsReadUseCase');

    await markAsReadUseCase.execute({
      notificationId: req.params.id,
      userId: req.userId,
    });

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark all notifications as read
 * PUT /api/notifications/read-all
 */
exports.markAllAsRead = async (req, res, next) => {
  try {
    const markAllAsReadUseCase = req.container.resolve('markAllAsReadUseCase');

    const result = await markAllAsReadUseCase.execute({
      userId: req.userId,
    });

    res.json({
      message: 'All notifications marked as read',
      count: result.count,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete notification
 * DELETE /api/notifications/:id
 */
exports.deleteNotification = async (req, res, next) => {
  try {
    const deleteNotificationUseCase = req.container.resolve('deleteNotificationUseCase');

    await deleteNotificationUseCase.execute({
      notificationId: req.params.id,
      userId: req.userId,
    });

    res.json({ message: 'Notification deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get unread count
 * GET /api/notifications/unread-count
 */
exports.getUnreadCount = async (req, res, next) => {
  try {
    const getUnreadCountUseCase = req.container.resolve('getUnreadCountUseCase');

    const result = await getUnreadCountUseCase.execute({
      userId: req.userId,
    });

    res.json({ unreadCount: result.count });
  } catch (error) {
    next(error);
  }
};
