const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError, ValidationError } = require('../../shared/errors');
const { UserUnfollowed } = require('../../../domain/user/events');

/**
 * Unfollow User Use Case
 *
 * Allows a user to unfollow another user.
 * Updates follower/following counts and publishes event.
 */
class UnfollowUserUseCase extends IUseCase {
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
   * @param {string} input.followerId - User ID who wants to unfollow
   * @param {string} input.followedId - User ID to be unfollowed
   * @returns {Promise<{message: string}>}
   */
  async execute(input) {
    const { followerId, followedId } = input;

    // Business rule: Cannot unfollow yourself
    if (followerId === followedId) {
      throw new ValidationError('Cannot unfollow yourself', 'userId');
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
      throw new NotFoundError(`User to unfollow not found: ${followedId}`, 'User');
    }

    // Check if actually following
    const existingFollow = await this.followRepository.findFollow(followerId, followedId);

    if (!existingFollow) {
      throw new ValidationError('Not following this user', 'userId');
    }

    // Remove follow relationship and update stats atomically
    await this.followRepository.deleteFollow(followerId, followedId);

    await Promise.all([
      this.followRepository.decrementFollowingCount(followerId),
      this.followRepository.decrementFollowerCount(followedId),
    ]);

    // Publish event
    await this.eventBus.publish(new UserUnfollowed(followerId, followedId));

    return { message: 'User unfollowed successfully' };
  }
}

module.exports = UnfollowUserUseCase;
