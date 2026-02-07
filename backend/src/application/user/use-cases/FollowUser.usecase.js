const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError, ValidationError } = require('../../shared/errors');
const { UserFollowed } = require('../../../domain/user/events');

/**
 * Follow User Use Case
 *
 * Allows a user to follow another user.
 * Enforces business rules (no self-follow) and updates follower/following counts.
 */
class FollowUserUseCase extends IUseCase {
  constructor(userRepository, followRepository, eventBus, transactionManager) {
    super();
    this.userRepository = userRepository;
    this.followRepository = followRepository;
    this.eventBus = eventBus;
    this.transactionManager = transactionManager;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.followerId - User ID who wants to follow
   * @param {string} input.followedId - User ID to be followed
   * @returns {Promise<{message: string}>}
   */
  async execute(input) {
    const { followerId, followedId } = input;

    // Business rule: Cannot follow yourself
    if (followerId === followedId) {
      throw new ValidationError('Cannot follow yourself', 'userId');
    }

    // Check if both users exist
    const [follower, followed] = await Promise.all([
      this.userRepository.findById(followerId),
      this.userRepository.findById(followedId),
    ]);

    if (!follower) {
      throw new NotFoundError(`Follower user not found: ${followerId}`, 'User');
    }

    if (!followed) {
      throw new NotFoundError(`User to follow not found: ${followedId}`, 'User');
    }

    // Check if already following
    const existingFollow = await this.followRepository.findFollow(followerId, followedId);

    if (existingFollow) {
      throw new ValidationError('Already following this user', 'userId');
    }

    // Create follow relationship and update stats atomically
    await this.followRepository.createFollow(followerId, followedId);

    await Promise.all([
      this.followRepository.incrementFollowingCount(followerId),
      this.followRepository.incrementFollowerCount(followedId),
    ]);

    // Publish event
    await this.eventBus.publish(new UserFollowed(followerId, followedId));

    return { message: 'User followed successfully' };
  }
}

module.exports = FollowUserUseCase;
