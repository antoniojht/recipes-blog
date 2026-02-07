const { User } = require('../models/User');
const { Blog } = require('../models/Blog');
const { Comment } = require('../models/Comment');
const { Report } = require('../models/Report');
const { Category } = require('../models/Category');

exports.getDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      totalBlogs,
      publishedBlogs,
      pendingBlogs,
      totalComments,
      pendingReports,
      recentUsers,
      recentBlogs,
    ] = await Promise.all([
      User.countDocuments(),
      Blog.countDocuments(),
      Blog.countDocuments({ status: 'published' }),
      Blog.countDocuments({ status: 'pending' }),
      Comment.countDocuments({ status: 'active' }),
      Report.countDocuments({ status: 'pending' }),
      User.find()
        .select('username email profile.displayName createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
      Blog.find()
        .populate('author', 'username')
        .select('title status createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    res.json({
      stats: {
        totalUsers,
        totalBlogs,
        publishedBlogs,
        pendingBlogs,
        totalComments,
        pendingReports,
      },
      recentUsers,
      recentBlogs,
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;
    const { status, role, search } = req.query;

    const query = {};

    if (status) query.status = status;
    if (role) query.role = role;
    if (search) {
      // Escape regex special characters to prevent ReDoS
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { username: { $regex: escapedSearch, $options: 'i' } },
        { email: { $regex: escapedSearch, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('username email role profile.displayName stats status createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(query),
    ]);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Error fetching users' });
  }
};

/**
 * Update user status
 * PUT /api/admin/users/:id/status
 */
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'banned', 'suspended'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    // Use BanUserUseCase for banning
    if (status === 'banned') {
      try {
        const banUserUseCase = req.container.resolve('banUserUseCase');

        const result = await banUserUseCase.execute({
          userId: id,
          adminId: req.userId,
          adminRole: req.user?.role || 'user',
          reason: req.body.reason || 'Violated community guidelines',
        });

        return res.json(result);
      } catch (error) {
        return next(error);
      }
    }

    // For other statuses, use legacy implementation for now
    const { User } = require('../models/User');
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent suspending admins
    if (user.role === 'admin' && status !== 'active') {
      return res.status(400).json({ message: 'Cannot suspend admin users' });
    }

    user.status = status;
    await user.save();

    res.json({
      message: `User ${status === 'suspended' ? 'suspended' : 'activated'}`,
      user: {
        id: user._id,
        username: user.username,
        status: user.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['admin', 'user'].includes(role)) {
      res.status(400).json({ message: 'Invalid role' });
      return;
    }

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select('username email role');

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.json({
      message: 'User role updated',
      user,
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Error updating user role' });
  }
};

exports.getPendingBlogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    const [blogs, total] = await Promise.all([
      Blog.find({ status: 'pending' })
        .populate('author', 'username profile.displayName')
        .populate('category', 'name')
        .select('title slug excerpt featuredImage createdAt')
        .sort({ createdAt: 1 }) // Oldest first
        .skip(skip)
        .limit(limit),
      Blog.countDocuments({ status: 'pending' }),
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
    console.error('Get pending blogs error:', error);
    res.status(500).json({ message: 'Error fetching pending blogs' });
  }
};

/**
 * Approve blog
 * POST /api/admin/blogs/:id/approve
 */
exports.approveBlog = async (req, res, next) => {
  try {
    const approveBlogUseCase = req.container.resolve('approveBlogUseCase');

    const result = await approveBlogUseCase.execute({
      blogId: req.params.id,
      adminId: req.userId,
      adminRole: req.user?.role || 'user',
    });

    // Update category blog count (legacy, will be moved to use case in future)
    const { Blog } = require('../models/Blog');
    const { Category } = require('../models/Category');
    const blog = await Blog.findById(req.params.id);
    if (blog && blog.category) {
      await Category.findByIdAndUpdate(blog.category, {
        $inc: { blogsCount: 1 },
      });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Reject blog
 * POST /api/admin/blogs/:id/reject
 */
exports.rejectBlog = async (req, res, next) => {
  try {
    const rejectBlogUseCase = req.container.resolve('rejectBlogUseCase');

    const result = await rejectBlogUseCase.execute({
      blogId: req.params.id,
      adminId: req.userId,
      adminRole: req.user?.role || 'user',
      reason: req.body.reason || 'Does not meet community guidelines',
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.getAllBlogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;
    const { status, search } = req.query;

    const query = {};

    if (status) query.status = status;
    if (search) {
      query.$text = { $search: search };
    }

    const [blogs, total] = await Promise.all([
      Blog.find(query)
        .populate('author', 'username')
        .populate('category', 'name')
        .select('title slug status stats createdAt publishedAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Blog.countDocuments(query),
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
    console.error('Get all blogs error:', error);
    res.status(500).json({ message: 'Error fetching blogs' });
  }
};

exports.deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findByIdAndDelete(id);

    if (!blog) {
      res.status(404).json({ message: 'Blog not found' });
      return;
    }

    // Update user's blog count
    await User.findByIdAndUpdate(blog.author, {
      $inc: { 'stats.blogsCount': -1 },
    });

    // Update category count
    if (blog.category && blog.status === 'published') {
      await Category.findByIdAndUpdate(blog.category, {
        $inc: { blogsCount: -1 },
      });
    }

    res.json({ message: 'Blog deleted' });
  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({ message: 'Error deleting blog' });
  }
};

exports.getReports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;
    const { status, targetType } = req.query;

    const query = {};

    if (status) query.status = status;
    if (targetType) query.targetType = targetType;

    const [reports, total] = await Promise.all([
      Report.find(query)
        .populate('reporter', 'username')
        .populate('targetBlog', 'title slug')
        .populate('targetComment', 'content')
        .populate('targetUser', 'username')
        .populate('reviewedBy', 'username')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Report.countDocuments(query),
    ]);

    res.json({
      reports,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ message: 'Error fetching reports' });
  }
};

exports.updateReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reviewNotes } = req.body;

    if (!['reviewed', 'resolved', 'dismissed'].includes(status)) {
      res.status(400).json({ message: 'Invalid status' });
      return;
    }

    const report = await Report.findByIdAndUpdate(
      id,
      {
        status,
        reviewNotes,
        reviewedBy: req.userId,
      },
      { new: true }
    )
      .populate('reporter', 'username')
      .populate('reviewedBy', 'username');

    if (!report) {
      res.status(404).json({ message: 'Report not found' });
      return;
    }

    res.json({
      message: 'Report updated',
      report,
    });
  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({ message: 'Error updating report' });
  }
};

exports.createReport = async (req, res) => {
  try {
    const { targetType, targetId, reason, description } = req.body;

    const reportData = {
      reporter: req.userId,
      targetType,
      reason,
      description,
    };

    // Set the appropriate target field based on type
    if (targetType === 'blog') {
      reportData.targetBlog = targetId;
    } else if (targetType === 'comment') {
      reportData.targetComment = targetId;
    } else if (targetType === 'user') {
      reportData.targetUser = targetId;
    }

    const report = await Report.create(reportData);

    res.status(201).json({
      message: 'Report submitted',
      report,
    });
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({ message: 'Error creating report' });
  }
};
