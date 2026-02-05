const blogService = require('../services/blog.service');
const { Blog } = require('../models/Blog');
const { Follow } = require('../models/Follow');

exports.getBlogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const { category, tag, search, difficulty, sort } = req.query;

    const filters = { category, tag, search, difficulty };
    const result = await blogService.getBlogs(filters, page, limit, sort || 'recent');

    res.json(result);
  } catch (error) {
    console.error('Get blogs error:', error);
    res.status(500).json({ message: 'Error fetching blogs' });
  }
};

exports.getBlogBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const userId = req.userId || null;

    const blog = await blogService.getBlogBySlug(slug, userId);

    res.json({ blog });
  } catch (error) {
    console.error('Get blog error:', error);
    const statusCode = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Error fetching blog';
    res.status(statusCode).json({ message });
  }
};

exports.createBlog = async (req, res) => {
  try {
    const blog = await blogService.createBlog(req.userId, req.body);

    res.status(201).json({
      message: 'Blog created',
      blog,
    });
  } catch (error) {
    console.error('Create blog error:', error);
    const statusCode = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Error creating blog';
    res.status(statusCode).json({ message });
  }
};

exports.updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = req.user?.role === 'admin';

    const blog = await blogService.updateBlog(id, req.userId, req.body, isAdmin);

    res.json({
      message: 'Blog updated',
      blog,
    });
  } catch (error) {
    console.error('Update blog error:', error);
    const statusCode = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Error updating blog';
    res.status(statusCode).json({ message });
  }
};

exports.deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = req.user?.role === 'admin';

    await blogService.deleteBlog(id, req.userId, isAdmin);

    res.json({ message: 'Blog deleted' });
  } catch (error) {
    console.error('Delete blog error:', error);
    const statusCode = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Error deleting blog';
    res.status(statusCode).json({ message });
  }
};

exports.likeBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await blogService.toggleLike(id, req.userId);

    res.json({
      message: result.liked ? 'Blog liked' : 'Blog unliked',
      liked: result.liked,
    });
  } catch (error) {
    console.error('Like blog error:', error);
    const statusCode = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Error liking blog';
    res.status(statusCode).json({ message });
  }
};

exports.favoriteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await blogService.toggleFavorite(id, req.userId);

    res.json({
      message: result.favorited ? 'Added to favorites' : 'Removed from favorites',
      favorited: result.favorited,
    });
  } catch (error) {
    console.error('Favorite blog error:', error);
    const statusCode = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Error favoriting blog';
    res.status(statusCode).json({ message });
  }
};

exports.getFeed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    // Get users the current user follows
    const following = await Follow.find({ follower: req.userId }).select(
      'following'
    );
    const followingIds = following.map((f) => f.following);

    if (followingIds.length === 0) {
      res.json({
        blogs: [],
        pagination: { page, limit, total: 0, pages: 0 },
      });
      return;
    }

    const [blogs, total] = await Promise.all([
      Blog.find({
        author: { $in: followingIds },
        status: 'published',
      })
        .populate('author', 'username profile.displayName profile.avatar')
        .populate('category', 'name slug')
        .select('title slug excerpt featuredImage recipe.prepTime recipe.cookTime recipe.difficulty stats tags publishedAt')
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit),
      Blog.countDocuments({
        author: { $in: followingIds },
        status: 'published',
      }),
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
    console.error('Get feed error:', error);
    res.status(500).json({ message: 'Error fetching feed' });
  }
};

exports.getMyBlogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;
    const status = req.query.status;

    const query = { author: req.userId };
    if (status) {
      query.status = status;
    }

    const [blogs, total] = await Promise.all([
      Blog.find(query)
        .populate('category', 'name slug')
        .select('title slug excerpt featuredImage status stats createdAt publishedAt')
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
    console.error('Get my blogs error:', error);
    res.status(500).json({ message: 'Error fetching blogs' });
  }
};

exports.getFavorites = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    const [favorites, total] = await Promise.all([
      Favorite.find({ user: req.userId })
        .populate({
          path: 'blog',
          populate: [
            { path: 'author', select: 'username profile.displayName profile.avatar' },
            { path: 'category', select: 'name slug' },
          ],
          select: 'title slug excerpt featuredImage stats publishedAt',
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Favorite.countDocuments({ user: req.userId }),
    ]);

    const blogs = favorites
      .map((f) => f.blog)
      .filter((blog) => blog && blog.status === 'published');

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
    console.error('Get favorites error:', error);
    res.status(500).json({ message: 'Error fetching favorites' });
  }
};
