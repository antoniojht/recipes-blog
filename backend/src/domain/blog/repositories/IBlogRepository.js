/**
 * Blog Repository Interface (Port)
 *
 * This interface defines the contract for blog persistence.
 * Infrastructure layer will provide the concrete implementation.
 *
 * All methods should return domain objects (Blog aggregates),
 * never infrastructure objects (Mongoose documents).
 */
class IBlogRepository {
  /**
   * Find a blog by its ID
   * @param {string} id - Blog ID
   * @returns {Promise<Blog|null>} - Blog aggregate or null if not found
   */
  async findById(id) {
    throw new Error('findById() must be implemented');
  }

  /**
   * Find a blog by its slug
   * @param {string} slug - Blog slug
   * @returns {Promise<Blog|null>} - Blog aggregate or null if not found
   */
  async findBySlug(slug) {
    throw new Error('findBySlug() must be implemented');
  }

  /**
   * Check if a slug already exists (for uniqueness validation)
   * @param {string} slug - Slug to check
   * @param {string} excludeId - Blog ID to exclude from check (for updates)
   * @returns {Promise<boolean>} - True if slug exists
   */
  async existsBySlug(slug, excludeId = null) {
    throw new Error('existsBySlug() must be implemented');
  }

  /**
   * Save a blog (create or update)
   * @param {Blog} blog - Blog aggregate
   * @param {Object} session - Optional MongoDB session for transactions
   * @returns {Promise<Blog>} - Saved blog aggregate
   */
  async save(blog, session = null) {
    throw new Error('save() must be implemented');
  }

  /**
   * Delete a blog by ID
   * @param {string} id - Blog ID
   * @param {Object} session - Optional MongoDB session for transactions
   * @returns {Promise<boolean>} - True if deleted
   */
  async delete(id, session = null) {
    throw new Error('delete() must be implemented');
  }

  /**
   * Find multiple blogs with filters and pagination
   * @param {Object} filters - Query filters
   * @param {string} filters.status - Filter by status
   * @param {string} filters.authorId - Filter by author
   * @param {string} filters.category - Filter by category
   * @param {string} filters.search - Text search
   * @param {Object} options - Query options
   * @param {number} options.page - Page number (1-indexed)
   * @param {number} options.limit - Items per page
   * @param {string} options.sort - Sort field
   * @param {string} options.order - Sort order ('asc' or 'desc')
   * @returns {Promise<{blogs: Blog[], total: number, page: number, totalPages: number}>}
   */
  async findMany(filters = {}, options = {}) {
    throw new Error('findMany() must be implemented');
  }

  /**
   * Increment view count atomically
   * @param {string} id - Blog ID
   * @returns {Promise<void>}
   */
  async incrementViews(id) {
    throw new Error('incrementViews() must be implemented');
  }

  /**
   * Increment like count atomically
   * @param {string} id - Blog ID
   * @returns {Promise<void>}
   */
  async incrementLikes(id) {
    throw new Error('incrementLikes() must be implemented');
  }

  /**
   * Decrement like count atomically
   * @param {string} id - Blog ID
   * @returns {Promise<void>}
   */
  async decrementLikes(id) {
    throw new Error('decrementLikes() must be implemented');
  }

  /**
   * Increment comment count atomically
   * @param {string} id - Blog ID
   * @returns {Promise<void>}
   */
  async incrementComments(id) {
    throw new Error('incrementComments() must be implemented');
  }

  /**
   * Decrement comment count atomically
   * @param {string} id - Blog ID
   * @returns {Promise<void>}
   */
  async decrementComments(id) {
    throw new Error('decrementComments() must be implemented');
  }

  /**
   * Increment favorite count atomically
   * @param {string} id - Blog ID
   * @returns {Promise<void>}
   */
  async incrementFavorites(id) {
    throw new Error('incrementFavorites() must be implemented');
  }

  /**
   * Decrement favorite count atomically
   * @param {string} id - Blog ID
   * @returns {Promise<void>}
   */
  async decrementFavorites(id) {
    throw new Error('decrementFavorites() must be implemented');
  }

  /**
   * Count blogs matching filters
   * @param {Object} filters - Query filters
   * @returns {Promise<number>} - Count of matching blogs
   */
  async count(filters = {}) {
    throw new Error('count() must be implemented');
  }
}

module.exports = IBlogRepository;
