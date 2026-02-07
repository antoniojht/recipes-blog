const IUseCase = require('../../shared/interfaces/IUseCase');
const Notification = require('../../../domain/notification/aggregates/Notification.aggregate');

/**
 * Create Notification Use Case
 *
 * Creates a new notification for a user.
 * Enforces business rule: cannot notify self.
 */
class CreateNotificationUseCase extends IUseCase {
  constructor(notificationRepository) {
    super();
    this.notificationRepository = notificationRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.recipientId - User ID to receive notification
   * @param {string} input.senderId - User ID who triggered the notification (optional)
   * @param {string} input.type - Notification type
   * @param {string} input.message - Notification message (optional, auto-generated if not provided)
   * @param {string} input.relatedBlogId - Related blog ID (optional)
   * @param {string} input.relatedCommentId - Related comment ID (optional)
   * @returns {Promise<Notification>}
   */
  async execute(input) {
    const {
      recipientId,
      senderId = null,
      type,
      message = null,
      relatedBlogId = null,
      relatedCommentId = null,
    } = input;

    // Create notification (will validate business rules)
    const notification = Notification.create({
      recipientId,
      senderId,
      type,
      message,
      relatedBlogId,
      relatedCommentId,
    });

    // Save to repository
    const savedNotification = await this.notificationRepository.save(notification);

    return savedNotification;
  }
}

module.exports = CreateNotificationUseCase;
