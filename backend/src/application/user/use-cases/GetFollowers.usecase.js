const IUseCase = require('../../shared/interfaces/IUseCase');

/**
 * Get Followers Use Case
 *
 * Retrieves the list of users following a specific user with pagination.
 */
class GetFollowersUseCase extends IUseCase {
  constructor(followRepository, userRepository) {
    super();
    this.followRepository = followRepository;
    this.userRepository = userRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - User ID to get followers for
   * @param {string} input.currentUserId - Current user ID (optional, for enrichment)
   * @param {number} input.page - Page number (default: 1)
   * @param {number} input.limit - Items per page (default: 20)
   * @returns {Promise<{followers: Array, pagination: Object}>}
   */
  async execute(input) {
    const { userId, currentUserId, page = 1, limit = 20 } = input;

    // Validate pagination
    const validatedPage = Math.max(1, parseInt(page));
    const validatedLimit = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (validatedPage - 1) * validatedLimit;

    // Get followers
    const [followers, total] = await Promise.all([
      this.followRepository.findFollowers(userId, {
        skip,
        limit: validatedLimit,
      }),
      this.followRepository.countFollowers(userId),
    ]);

    // Enrich with following status if currentUserId provided
    let enrichedFollowers = followers;
    if (currentUserId) {
      enrichedFollowers = await Promise.all(
        followers.map(async (follower) => ({
          ...follower,
          isFollowing: await this.followRepository.isFollowing(currentUserId, follower._id.toString()),
        }))
      );
    }

    return {
      followers: enrichedFollowers,
      pagination: {
        page: validatedPage,
        limit: validatedLimit,
        total,
        pages: Math.ceil(total / validatedLimit),
      },
    };
  }
}

module.exports = GetFollowersUseCase;
