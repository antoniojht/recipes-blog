const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError, AuthorizationError } = require('../../shared/errors');

/**
 * Mark Notification As Read Use Case
 *
 * Marks a notification as read.
 * Only the recipient can mark their own notifications as read.
 */
class MarkAsReadUseCase extends IUseCase {
  constructor(notificationRepository) {
    super();
    this.notificationRepository = notificationRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.notificationId - Notification ID to mark as read
   * @param {string} input.userId - User ID making the request
   * @returns {Promise<void>}
   */
  async execute(input) {
    const { notificationId, userId } = input;

    // Find notification
    const notification = await this.notificationRepository.findById(notificationId);

    if (!notification) {
      throw new NotFoundError(`Notification not found: ${notificationId}`, 'Notification');
    }

    // Check authorization: only recipient can mark as read
    if (!notification.isForUser(userId)) {
      throw new AuthorizationError('You can only mark your own notifications as read');
    }

    // Mark as read
    notification.markAsRead();

    // Save
    await this.notificationRepository.save(notification);
  }
}

module.exports = MarkAsReadUseCase;
