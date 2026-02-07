/**
 * User Controller (Hexagonal Architecture)
 *
 * Thin HTTP adapter for user operations.
 * Partially migrated - Follow operations will be in Phase 4 (Engagement Context).
 */

/**
 * Get user profile by username
 * GET /api/users/:username
 */
exports.getProfile = async (req, res, next) => {
  try {
    const getUserProfileUseCase = req.container.resolve('getUserProfileUseCase');

    const user = await getUserProfileUseCase.execute({
      username: req.params.username,
    });

    // Check if current user is following (legacy for now, will be in Phase 4)
    let isFollowing = false;
    if (req.userId) {
      const { Follow } = require('../../../models/Follow');
      const follow = await Follow.findOne({
        follower: req.userId,
        following: user.id,
      });
      isFollowing = !!follow;
    }

    res.json({
      user: {
        ...user,
        isFollowing,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update current user's profile
 * PUT /api/users/profile
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const updateProfileUseCase = req.container.resolve('updateProfileUseCase');

    const user = await updateProfileUseCase.execute({
      userId: req.userId,
      data: {
        displayName: req.body.displayName,
        bio: req.body.bio,
        avatar: req.body.avatar,
        location: req.body.location,
        socialLinks: req.body.socialLinks,
      },
    });

    res.json({
      message: 'Profile updated',
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Follow user
 * POST /api/users/:userId/follow
 *
 * NOTE: Will be migrated to FollowUserUseCase in Phase 4 (Engagement Context)
 * Keeping legacy implementation for now
 */
exports.followUser = async (req, res, next) => {
  try {
    const { User } = require('../../../models/User');
    const { Follow } = require('../../../models/Follow');
    const { notifyNewFollower } = require('../../../services/notification.service');

    const { userId } = req.params;

    if (userId === req.userId) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const userToFollow = await User.findById(userId);

    if (!userToFollow || userToFollow.status !== 'active') {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already following
    const existingFollow = await Follow.findOne({
      follower: req.userId,
      following: userId,
    });

    if (existingFollow) {
      return res.status(400).json({ message: 'Already following this user' });
    }

    // Create follow relationship
    await Follow.create({
      follower: req.userId,
      following: userId,
    });

    // Update stats
    await User.findByIdAndUpdate(req.userId, {
      $inc: { 'stats.followingCount': 1 },
    });
    await User.findByIdAndUpdate(userId, {
      $inc: { 'stats.followersCount': 1 },
    });

    // Send notification
    await notifyNewFollower(req.userId, userId);

    res.json({ message: 'Now following user' });
  } catch (error) {
    next(error);
  }
};

/**
 * Unfollow user
 * DELETE /api/users/:userId/follow
 *
 * NOTE: Will be migrated to UnfollowUserUseCase in Phase 4 (Engagement Context)
 * Keeping legacy implementation for now
 */
exports.unfollowUser = async (req, res, next) => {
  try {
    const { User } = require('../../../models/User');
    const { Follow } = require('../../../models/Follow');

    const { userId } = req.params;

    const follow = await Follow.findOneAndDelete({
      follower: req.userId,
      following: userId,
    });

    if (!follow) {
      return res.status(400).json({ message: 'Not following this user' });
    }

    // Update stats
    await User.findByIdAndUpdate(req.userId, {
      $inc: { 'stats.followingCount': -1 },
    });
    await User.findByIdAndUpdate(userId, {
      $inc: { 'stats.followersCount': -1 },
    });

    res.json({ message: 'Unfollowed user' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's followers
 * GET /api/users/:userId/followers
 *
 * NOTE: Keeping legacy implementation for now
 */
exports.getFollowers = async (req, res, next) => {
  try {
    const { Follow } = require('../../../models/Follow');

    const { userId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    const [followers, total] = await Promise.all([
      Follow.find({ following: userId })
        .populate('follower', 'username profile.displayName profile.avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Follow.countDocuments({ following: userId }),
    ]);

    res.json({
      followers: followers.map((f) => f.follower),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get users being followed
 * GET /api/users/:userId/following
 *
 * NOTE: Keeping legacy implementation for now
 */
exports.getFollowing = async (req, res, next) => {
  try {
    const { Follow } = require('../../../models/Follow');

    const { userId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    const [following, total] = await Promise.all([
      Follow.find({ follower: userId })
        .populate('following', 'username profile.displayName profile.avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Follow.countDocuments({ follower: userId }),
    ]);

    res.json({
      following: following.map((f) => f.following),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's blogs
 * GET /api/users/:userId/blogs
 */
exports.getUserBlogs = async (req, res, next) => {
  try {
    const getBlogsListUseCase = req.container.resolve('getBlogsListUseCase');

    const { userId } = req.params;
    const isOwnProfile = req.userId === userId;

    // Only show published blogs for other users
    const result = await getBlogsListUseCase.execute({
      authorId: userId,
      status: isOwnProfile ? undefined : 'published',
      page: req.query.page,
      limit: req.query.limit,
      sort: 'createdAt',
      order: 'desc',
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};
