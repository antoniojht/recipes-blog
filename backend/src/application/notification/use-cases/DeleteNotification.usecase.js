const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError, AuthorizationError } = require('../../shared/errors');

/**
 * Delete Notification Use Case
 *
 * Deletes a notification.
 * Users can only delete their own notifications.
 */
class DeleteNotificationUseCase extends IUseCase {
  constructor(notificationRepository) {
    super();
    this.notificationRepository = notificationRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.notificationId - Notification ID to delete
   * @param {string} input.userId - Current user ID
   * @returns {Promise<{success: boolean}>}
   */
  async execute(input) {
    const { notificationId, userId } = input;

    // Find notification
    const notification = await this.notificationRepository.findById(notificationId);

    if (!notification) {
      throw new NotFoundError(`Notification not found: ${notificationId}`, 'Notification');
    }

    // Check authorization - users can only delete their own notifications
    if (notification.recipientId !== userId) {
      throw new AuthorizationError('You can only delete your own notifications');
    }

    // Delete notification
    await this.notificationRepository.delete(notificationId);

    return { success: true };
  }
}

module.exports = DeleteNotificationUseCase;
