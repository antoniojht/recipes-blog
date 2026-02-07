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
      const { Follow } = require('../models/Follow');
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
 */
exports.followUser = async (req, res, next) => {
  try {
    const followUserUseCase = req.container.resolve('followUserUseCase');

    const result = await followUserUseCase.execute({
      followerId: req.userId,
      followedId: req.params.userId,
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Unfollow user
 * DELETE /api/users/:userId/follow
 */
exports.unfollowUser = async (req, res, next) => {
  try {
    const unfollowUserUseCase = req.container.resolve('unfollowUserUseCase');

    const result = await unfollowUserUseCase.execute({
      followerId: req.userId,
      followedId: req.params.userId,
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's followers
 * GET /api/users/:userId/followers
 */
exports.getFollowers = async (req, res, next) => {
  try {
    const getFollowersUseCase = req.container.resolve('getFollowersUseCase');

    const { userId } = req.params;
    const result = await getFollowersUseCase.execute({
      userId,
      currentUserId: req.userId, // Optional, for enrichment
      page: parseInt(req.query.page) || 1,
      limit: Math.min(parseInt(req.query.limit) || 20, 100),
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get users being followed
 * GET /api/users/:userId/following
 */
exports.getFollowing = async (req, res, next) => {
  try {
    const getFollowingUseCase = req.container.resolve('getFollowingUseCase');

    const { userId } = req.params;
    const result = await getFollowingUseCase.execute({
      userId,
      currentUserId: req.userId, // Optional, for enrichment
      page: parseInt(req.query.page) || 1,
      limit: Math.min(parseInt(req.query.limit) || 20, 100),
    });

    res.json(result);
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
