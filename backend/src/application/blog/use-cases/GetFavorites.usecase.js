const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError } = require('../../shared/errors');

/**
 * Get Favorites Use Case
 *
 * Retrieves the list of blogs favorited by a user with pagination.
 */
class GetFavoritesUseCase extends IUseCase {
  constructor(engagementRepository, blogRepository) {
    super();
    this.engagementRepository = engagementRepository;
    this.blogRepository = blogRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - User ID
   * @param {number} input.page - Page number (default: 1)
   * @param {number} input.limit - Items per page (default: 10)
   * @returns {Promise<{blogs: Array, pagination: Object}>}
   */
  async execute(input) {
    const { userId, page = 1, limit = 10 } = input;

    // Validate pagination
    const validatedPage = Math.max(1, parseInt(page));
    const validatedLimit = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (validatedPage - 1) * validatedLimit;

    // Get favorited blogs
    const [blogs, total] = await Promise.all([
      this.engagementRepository.findFavoritesByUser(userId, {
        skip,
        limit: validatedLimit,
      }),
      this.engagementRepository.countFavoritesByUser(userId),
    ]);

    // Enrich blogs with user engagement data
    const enrichedBlogs = await Promise.all(
      blogs.map(async (blog) => ({
        ...blog,
        isLiked: await this.engagementRepository.hasUserLikedBlog(userId, blog._id.toString()),
        isFavorited: true, // Already in favorites list
      }))
    );

    return {
      blogs: enrichedBlogs,
      pagination: {
        page: validatedPage,
        limit: validatedLimit,
        total,
        pages: Math.ceil(total / validatedLimit),
      },
    };
  }
}

module.exports = GetFavoritesUseCase;
