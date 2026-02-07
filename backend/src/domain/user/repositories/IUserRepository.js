/**
 * User Repository Interface (Port)
 *
 * This interface defines the contract for user persistence.
 * Infrastructure layer will provide the concrete implementation.
 */
class IUserRepository {
  /**
   * Find a user by ID
   * @param {string} id - User ID
   * @returns {Promise<User|null>} - User aggregate or null
   */
  async findById(id) {
    throw new Error('findById() must be implemented');
  }

  /**
   * Find a user by email
   * @param {string} email - User email
   * @returns {Promise<User|null>} - User aggregate or null
   */
  async findByEmail(email) {
    throw new Error('findByEmail() must be implemented');
  }

  /**
   * Find a user by username
   * @param {string} username - Username
   * @returns {Promise<User|null>} - User aggregate or null
   */
  async findByUsername(username) {
    throw new Error('findByUsername() must be implemented');
  }

  /**
   * Find a user by refresh token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<User|null>} - User aggregate or null
   */
  async findByRefreshToken(refreshToken) {
    throw new Error('findByRefreshToken() must be implemented');
  }

  /**
   * Check if email exists
   * @param {string} email - Email to check
   * @param {string} excludeId - User ID to exclude from check
   * @returns {Promise<boolean>} - True if exists
   */
  async existsByEmail(email, excludeId = null) {
    throw new Error('existsByEmail() must be implemented');
  }

  /**
   * Check if username exists
   * @param {string} username - Username to check
   * @param {string} excludeId - User ID to exclude from check
   * @returns {Promise<boolean>} - True if exists
   */
  async existsByUsername(username, excludeId = null) {
    throw new Error('existsByUsername() must be implemented');
  }

  /**
   * Save user (create or update)
   * @param {User} user - User aggregate
   * @param {Object} session - Optional MongoDB session for transactions
   * @returns {Promise<User>} - Saved user aggregate
   */
  async save(user, session = null) {
    throw new Error('save() must be implemented');
  }

  /**
   * Delete user by ID
   * @param {string} id - User ID
   * @param {Object} session - Optional MongoDB session
   * @returns {Promise<boolean>} - True if deleted
   */
  async delete(id, session = null) {
    throw new Error('delete() must be implemented');
  }

  /**
   * Find multiple users with filters
   * @param {Object} filters - Query filters
   * @param {Object} options - Query options (page, limit, sort)
   * @returns {Promise<{users: User[], total: number, page: number, totalPages: number}>}
   */
  async findMany(filters = {}, options = {}) {
    throw new Error('findMany() must be implemented');
  }

  /**
   * Increment blogs count atomically
   * @param {string} id - User ID
   * @returns {Promise<void>}
   */
  async incrementBlogsCount(id) {
    throw new Error('incrementBlogsCount() must be implemented');
  }

  /**
   * Decrement blogs count atomically
   * @param {string} id - User ID
   * @returns {Promise<void>}
   */
  async decrementBlogsCount(id) {
    throw new Error('decrementBlogsCount() must be implemented');
  }

  /**
   * Increment followers count atomically
   * @param {string} id - User ID
   * @returns {Promise<void>}
   */
  async incrementFollowersCount(id) {
    throw new Error('incrementFollowersCount() must be implemented');
  }

  /**
   * Decrement followers count atomically
   * @param {string} id - User ID
   * @returns {Promise<void>}
   */
  async decrementFollowersCount(id) {
    throw new Error('decrementFollowersCount() must be implemented');
  }

  /**
   * Increment following count atomically
   * @param {string} id - User ID
   * @returns {Promise<void>}
   */
  async incrementFollowingCount(id) {
    throw new Error('incrementFollowingCount() must be implemented');
  }

  /**
   * Decrement following count atomically
   * @param {string} id - User ID
   * @returns {Promise<void>}
   */
  async decrementFollowingCount(id) {
    throw new Error('decrementFollowingCount() must be implemented');
  }
}

module.exports = IUserRepository;
