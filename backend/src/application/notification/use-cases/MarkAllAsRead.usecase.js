const IUseCase = require('../../shared/interfaces/IUseCase');

/**
 * Mark All Notifications As Read Use Case
 *
 * Marks all notifications as read for a user.
 */
class MarkAllAsReadUseCase extends IUseCase {
  constructor(notificationRepository) {
    super();
    this.notificationRepository = notificationRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - User ID to mark all notifications as read
   * @returns {Promise<{count: number}>}
   */
  async execute(input) {
    const { userId } = input;

    const count = await this.notificationRepository.markAllAsRead(userId);

    return { count };
  }
}

module.exports = MarkAllAsReadUseCase;
