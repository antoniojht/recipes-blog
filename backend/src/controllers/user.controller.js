const { User } = require('../models/User');
const { Blog } = require('../models/Blog');
const { Follow } = require('../models/Follow');
const { notifyNewFollower } = require('../services/notification.service');

exports.getProfile = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username, status: 'active' }).select(
      'username profile stats createdAt'
    );

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // Check if current user is following
    let isFollowing = false;
    if (req.userId) {
      const follow = await Follow.findOne({
        follower: req.userId,
        following: user._id,
      });
      isFollowing = !!follow;
    }

    res.json({
      user: {
        id: user._id,
        username: user.username,
        profile: user.profile,
        stats: user.stats,
        createdAt: user.createdAt,
        isFollowing,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Error fetching profile' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { displayName, bio, avatar, location, socialLinks } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // Update profile fields
    if (displayName !== undefined) user.profile.displayName = displayName;
    if (bio !== undefined) user.profile.bio = bio;
    if (avatar !== undefined) user.profile.avatar = avatar;
    if (location !== undefined) user.profile.location = location;
    if (socialLinks !== undefined) {
      // Whitelist social links fields to prevent arbitrary field injection
      const { website, twitter, instagram, youtube } = socialLinks;
      user.profile.socialLinks = { website, twitter, instagram, youtube };
    }

    await user.save();

    res.json({
      message: 'Profile updated',
      user: {
        id: user._id,
        username: user.username,
        profile: user.profile,
      },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Error updating profile' });
  }
};

exports.followUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.userId) {
      res.status(400).json({ message: 'You cannot follow yourself' });
      return;
    }

    const userToFollow = await User.findById(userId);

    if (!userToFollow || userToFollow.status !== 'active') {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // Check if already following
    const existingFollow = await Follow.findOne({
      follower: req.userId,
      following: userId,
    });

    if (existingFollow) {
      res.status(400).json({ message: 'Already following this user' });
      return;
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
    console.error('Follow user error:', error);
    res.status(500).json({ message: 'Error following user' });
  }
};

exports.unfollowUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const follow = await Follow.findOneAndDelete({
      follower: req.userId,
      following: userId,
    });

    if (!follow) {
      res.status(400).json({ message: 'Not following this user' });
      return;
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
    console.error('Unfollow user error:', error);
    res.status(500).json({ message: 'Error unfollowing user' });
  }
};

exports.getFollowers = async (req, res) => {
  try {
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
    console.error('Get followers error:', error);
    res.status(500).json({ message: 'Error fetching followers' });
  }
};

exports.getFollowing = async (req, res) => {
  try {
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
    console.error('Get following error:', error);
    res.status(500).json({ message: 'Error fetching following' });
  }
};

exports.getUserBlogs = async (req, res) => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    // Only show published blogs for other users
    const isOwnProfile = req.userId === userId;
    const statusFilter = isOwnProfile
      ? { author: userId }
      : { author: userId, status: 'published' };

    const [blogs, total] = await Promise.all([
      Blog.find(statusFilter)
        .populate('category', 'name slug')
        .select('title slug excerpt featuredImage stats status publishedAt createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Blog.countDocuments(statusFilter),
    ]);

    res.json({
      blogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get user blogs error:', error);
    res.status(500).json({ message: 'Error fetching user blogs' });
  }
};
