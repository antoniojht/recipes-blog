const IUseCase = require('../../shared/interfaces/IUseCase');

/**
 * Get Feed Use Case
 *
 * Retrieves blogs from users that the current user is following.
 * Returns a personalized feed with pagination.
 */
class GetFeedUseCase extends IUseCase {
  constructor(blogRepository, followRepository, engagementRepository) {
    super();
    this.blogRepository = blogRepository;
    this.followRepository = followRepository;
    this.engagementRepository = engagementRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - Current user ID
   * @param {number} input.page - Page number (default: 1)
   * @param {number} input.limit - Items per page (default: 10)
   * @returns {Promise<{blogs: Array, pagination: Object}>}
   */
  async execute(input) {
    const { userId, page = 1, limit = 10 } = input;

    // Validate pagination
    const validatedPage = Math.max(1, parseInt(page));
    const validatedLimit = Math.min(100, Math.max(1, parseInt(limit)));

    // Get list of users the current user is following
    const followingUsers = await this.followRepository.findFollowing(userId, {
      skip: 0,
      limit: 1000, // Get all following (reasonable limit)
    });

    // Extract user IDs
    const followingIds = followingUsers.map(user => user._id.toString());

    // If not following anyone, return empty feed
    if (followingIds.length === 0) {
      return {
        blogs: [],
        pagination: {
          page: validatedPage,
          limit: validatedLimit,
          total: 0,
          pages: 0,
        },
      };
    }

    // Get blogs from followed users (published only)
    const { Blog } = require('../../../models/Blog');
    const skip = (validatedPage - 1) * validatedLimit;

    const [blogs, total] = await Promise.all([
      Blog.find({
        author: { $in: followingIds },
        status: 'published',
      })
        .populate('author', 'username profile.displayName profile.avatar')
        .populate('category', 'name slug')
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(validatedLimit)
        .lean(),
      Blog.countDocuments({
        author: { $in: followingIds },
        status: 'published',
      }),
    ]);

    // Enrich blogs with user engagement data
    const enrichedBlogs = await Promise.all(
      blogs.map(async (blog) => ({
        ...blog,
        isLiked: await this.engagementRepository.hasUserLikedBlog(userId, blog._id.toString()),
        isFavorited: await this.engagementRepository.hasUserFavoritedBlog(userId, blog._id.toString()),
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

module.exports = GetFeedUseCase;
