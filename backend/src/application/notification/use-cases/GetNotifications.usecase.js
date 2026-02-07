const IUseCase = require('../../shared/interfaces/IUseCase');

/**
 * Get Notifications Use Case
 *
 * Retrieves notifications for a user with pagination.
 */
class GetNotificationsUseCase extends IUseCase {
  constructor(notificationRepository) {
    super();
    this.notificationRepository = notificationRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - User ID to get notifications for
   * @param {number} input.page - Page number (default: 1)
   * @param {number} input.limit - Items per page (default: 20, max: 50)
   * @param {boolean} input.unreadOnly - Only unread notifications (default: false)
   * @returns {Promise<{notifications: Array, total: number, page: number, totalPages: number}>}
   */
  async execute(input) {
    const {
      userId,
      page = 1,
      limit = 20,
      unreadOnly = false,
    } = input;

    // Cap limit at 50
    const cappedLimit = Math.min(limit, 50);

    const result = await this.notificationRepository.findByRecipient(userId, {
      page,
      limit: cappedLimit,
      unreadOnly,
    });

    return result;
  }
}

module.exports = GetNotificationsUseCase;
