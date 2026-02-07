/**
 * Notification Repository Interface (Port)
 *
 * Defines contract for notification persistence.
 * Implementations are in infrastructure layer.
 */
class INotificationRepository {
  /**
   * Save notification
   * @param {Notification} notification
   * @param {Object} session - Optional transaction session
   * @returns {Promise<Notification>}
   */
  async save(notification, session = null) {
    throw new Error('Not implemented');
  }

  /**
   * Find notification by ID
   * @param {string} id
   * @returns {Promise<Notification|null>}
   */
  async findById(id) {
    throw new Error('Not implemented');
  }

  /**
   * Find notifications by recipient
   * @param {string} recipientId
   * @param {Object} options - { page, limit, unreadOnly }
   * @returns {Promise<{notifications: Notification[], total: number, page: number, totalPages: number}>}
   */
  async findByRecipient(recipientId, options = {}) {
    throw new Error('Not implemented');
  }

  /**
   * Count unread notifications for a user
   * @param {string} recipientId
   * @returns {Promise<number>}
   */
  async countUnread(recipientId) {
    throw new Error('Not implemented');
  }

  /**
   * Mark notification as read
   * @param {string} id
   * @returns {Promise<void>}
   */
  async markAsRead(id) {
    throw new Error('Not implemented');
  }

  /**
   * Mark all notifications as read for a user
   * @param {string} recipientId
   * @returns {Promise<number>} - Number of notifications marked as read
   */
  async markAllAsRead(recipientId) {
    throw new Error('Not implemented');
  }

  /**
   * Delete notification
   * @param {string} id
   * @returns {Promise<void>}
   */
  async delete(id) {
    throw new Error('Not implemented');
  }

  /**
   * Delete all notifications for a user
   * @param {string} recipientId
   * @returns {Promise<number>} - Number of notifications deleted
   */
  async deleteAllForUser(recipientId) {
    throw new Error('Not implemented');
  }
}

module.exports = INotificationRepository;
