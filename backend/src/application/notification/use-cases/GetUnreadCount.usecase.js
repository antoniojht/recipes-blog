const IUseCase = require('../../shared/interfaces/IUseCase');

/**
 * Get Unread Count Use Case
 *
 * Gets the count of unread notifications for a user.
 */
class GetUnreadCountUseCase extends IUseCase {
  constructor(notificationRepository) {
    super();
    this.notificationRepository = notificationRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - User ID to get unread count for
   * @returns {Promise<{count: number}>}
   */
  async execute(input) {
    const { userId } = input;

    const count = await this.notificationRepository.countUnread(userId);

    return { count };
  }
}

module.exports = GetUnreadCountUseCase;
