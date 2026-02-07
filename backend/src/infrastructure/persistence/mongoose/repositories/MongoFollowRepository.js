const { Follow } = require('../../../../models/Follow');
const { User } = require('../../../../models/User');

/**
 * Follow Repository - Mongoose Implementation
 *
 * Handles follow/unfollow relationships persistence.
 * Manages follower/following counts and relationships.
 */
class MongoFollowRepository {
  /**
   * Find follow relationship
   */
  async findFollow(followerId, followingId) {
    return Follow.findOne({ follower: followerId, following: followingId });
  }

  /**
   * Create follow relationship
   */
  async createFollow(followerId, followingId) {
    return Follow.create({ follower: followerId, following: followingId });
  }

  /**
   * Delete follow relationship
   */
  async deleteFollow(followerId, followingId) {
    return Follow.deleteOne({ follower: followerId, following: followingId });
  }

  /**
   * Check if user is following another user
   */
  async isFollowing(followerId, followingId) {
    const follow = await this.findFollow(followerId, followingId);
    return !!follow;
  }

  /**
   * Get user's followers with pagination
   */
  async findFollowers(userId, { skip = 0, limit = 20 } = {}) {
    const followers = await Follow.find({ following: userId })
      .populate('follower', 'username profile.displayName profile.avatar stats.followersCount stats.followingCount')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return followers.map(f => f.follower);
  }

  /**
   * Get all followers (no pagination) - for notifications
   */
  async getAllFollowers(userId) {
    return Follow.find({ following: userId }).select('follower').lean();
  }

  /**
   * Count user's followers
   */
  async countFollowers(userId) {
    return Follow.countDocuments({ following: userId });
  }

  /**
   * Get users that a user is following with pagination
   */
  async findFollowing(userId, { skip = 0, limit = 20 }) {
    const following = await Follow.find({ follower: userId })
      .populate('following', 'username profile.displayName profile.avatar stats.followersCount stats.followingCount')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return following.map(f => f.following);
  }

  /**
   * Count users that a user is following
   */
  async countFollowing(userId) {
    return Follow.countDocuments({ follower: userId });
  }

  /**
   * Increment follower count for a user
   */
  async incrementFollowerCount(userId) {
    return User.findByIdAndUpdate(
      userId,
      { $inc: { 'stats.followersCount': 1 } },
      { new: true }
    );
  }

  /**
   * Decrement follower count for a user
   */
  async decrementFollowerCount(userId) {
    return User.findByIdAndUpdate(
      userId,
      { $inc: { 'stats.followersCount': -1 } },
      { new: true }
    );
  }

  /**
   * Increment following count for a user
   */
  async incrementFollowingCount(userId) {
    return User.findByIdAndUpdate(
      userId,
      { $inc: { 'stats.followingCount': 1 } },
      { new: true }
    );
  }

  /**
   * Decrement following count for a user
   */
  async decrementFollowingCount(userId) {
    return User.findByIdAndUpdate(
      userId,
      { $inc: { 'stats.followingCount': -1 } },
      { new: true }
    );
  }

  /**
   * Delete all follow relationships for a user (when deleting user)
   */
  async deleteAllUserFollows(userId) {
    await Promise.all([
      Follow.deleteMany({ follower: userId }),
      Follow.deleteMany({ following: userId }),
    ]);
  }
}

module.exports = MongoFollowRepository;
