const IUseCase = require('../../shared/interfaces/IUseCase');

/**
 * Get Following Use Case
 *
 * Retrieves the list of users that a specific user is following with pagination.
 */
class GetFollowingUseCase extends IUseCase {
  constructor(followRepository, userRepository) {
    super();
    this.followRepository = followRepository;
    this.userRepository = userRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - User ID to get following list for
   * @param {string} input.currentUserId - Current user ID (optional, for enrichment)
   * @param {number} input.page - Page number (default: 1)
   * @param {number} input.limit - Items per page (default: 20)
   * @returns {Promise<{following: Array, pagination: Object}>}
   */
  async execute(input) {
    const { userId, currentUserId, page = 1, limit = 20 } = input;

    // Validate pagination
    const validatedPage = Math.max(1, parseInt(page));
    const validatedLimit = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (validatedPage - 1) * validatedLimit;

    // Get following
    const [following, total] = await Promise.all([
      this.followRepository.findFollowing(userId, {
        skip,
        limit: validatedLimit,
      }),
      this.followRepository.countFollowing(userId),
    ]);

    // Enrich with following status if currentUserId provided
    let enrichedFollowing = following;
    if (currentUserId) {
      enrichedFollowing = await Promise.all(
        following.map(async (user) => ({
          ...user,
          isFollowing: await this.followRepository.isFollowing(currentUserId, user._id.toString()),
        }))
      );
    }

    return {
      following: enrichedFollowing,
      pagination: {
        page: validatedPage,
        limit: validatedLimit,
        total,
        pages: Math.ceil(total / validatedLimit),
      },
    };
  }
}

module.exports = GetFollowingUseCase;
