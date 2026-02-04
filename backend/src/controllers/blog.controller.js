const { Blog } = require('../models/Blog');
const { Like } = require('../models/Like');
const { Favorite } = require('../models/Favorite');
const { Follow } = require('../models/Follow');
const { User } = require('../models/User');
const { Category } = require('../models/Category');
const {
  notifyBlogLike,
  notifyFollowersNewBlog,
} = require('../services/notification.service');

exports.getBlogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { category, tag, search, difficulty, sort } = req.query;

    // Build query
    const query = { status: 'published' };

    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) query.category = cat._id;
    }

    if (tag) {
      query.tags = tag;
    }

    if (difficulty) {
      query['recipe.difficulty'] = difficulty;
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Sort options
    let sortOption = { publishedAt: -1 };
    if (sort === 'popular') {
      sortOption = { 'stats.views': -1 };
    } else if (sort === 'likes') {
      sortOption = { 'stats.likes': -1 };
    }

    const [blogs, total] = await Promise.all([
      Blog.find(query)
        .populate('author', 'username profile.displayName profile.avatar')
        .populate('category', 'name slug')
        .select('title slug excerpt featuredImage recipe.prepTime recipe.cookTime recipe.difficulty stats tags publishedAt')
        .sort(sortOption)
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
    console.error('Get blogs error:', error);
    res.status(500).json({ message: 'Error fetching blogs' });
  }
};

exports.getBlogBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const blog = await Blog.findOne({ slug })
      .populate('author', 'username profile.displayName profile.avatar profile.bio')
      .populate('category', 'name slug');

    if (!blog) {
      res.status(404).json({ message: 'Blog not found' });
      return;
    }

    // Check if user can view this blog
    const isAuthor = req.userId && blog.author._id.toString() === req.userId;
    const isAdmin = req.user?.role === 'admin';

    if (blog.status !== 'published' && !isAuthor && !isAdmin) {
      res.status(404).json({ message: 'Blog not found' });
      return;
    }

    // Increment view count
    await Blog.findByIdAndUpdate(blog._id, { $inc: { 'stats.views': 1 } });

    // Check if user has liked/favorited
    let hasLiked = false;
    let hasFavorited = false;

    if (req.userId) {
      const [like, favorite] = await Promise.all([
        Like.findOne({ user: req.userId, blog: blog._id }),
        Favorite.findOne({ user: req.userId, blog: blog._id }),
      ]);
      hasLiked = !!like;
      hasFavorited = !!favorite;
    }

    res.json({
      blog: {
        ...blog.toObject(),
        hasLiked,
        hasFavorited,
      },
    });
  } catch (error) {
    console.error('Get blog error:', error);
    res.status(500).json({ message: 'Error fetching blog' });
  }
};

exports.createBlog = async (req, res) => {
  try {
    const {
      title,
      content,
      excerpt,
      featuredImage,
      recipe,
      category,
      tags,
      status,
    } = req.body;

    // Validate category if provided
    if (category) {
      const cat = await Category.findById(category);
      if (!cat) {
        res.status(400).json({ message: 'Invalid category' });
        return;
      }
    }

    const blog = await Blog.create({
      author: req.userId,
      title,
      content,
      excerpt,
      featuredImage,
      recipe,
      category,
      tags,
      status: status === 'pending' ? 'pending' : 'draft',
    });

    // Update user's blog count
    await User.findByIdAndUpdate(req.userId, {
      $inc: { 'stats.blogsCount': 1 },
    });

    // Update category blog count
    if (category && blog.status === 'published') {
      await Category.findByIdAndUpdate(category, {
        $inc: { blogsCount: 1 },
      });
    }

    res.status(201).json({
      message: 'Blog created',
      blog,
    });
  } catch (error) {
    console.error('Create blog error:', error);
    res.status(500).json({ message: 'Error creating blog' });
  }
};

exports.updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const blog = await Blog.findById(id);

    if (!blog) {
      res.status(404).json({ message: 'Blog not found' });
      return;
    }

    // Check ownership
    if (blog.author.toString() !== req.userId && req.user?.role !== 'admin') {
      res.status(403).json({ message: 'Not authorized to edit this blog' });
      return;
    }

    const oldCategory = blog.category;
    const oldStatus = blog.status;

    // Update allowed fields
    const allowedFields = [
      'title',
      'content',
      'excerpt',
      'featuredImage',
      'recipe',
      'category',
      'tags',
    ];

    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        blog[field] = updates[field];
      }
    });

    // Handle status change (user can only change to draft or pending)
    if (updates.status && ['draft', 'pending'].includes(updates.status)) {
      blog.status = updates.status;
    }

    await blog.save();

    // Update category counts if changed
    if (blog.category?.toString() !== oldCategory?.toString()) {
      if (oldCategory && oldStatus === 'published') {
        await Category.findByIdAndUpdate(oldCategory, {
          $inc: { blogsCount: -1 },
        });
      }
      if (blog.category && blog.status === 'published') {
        await Category.findByIdAndUpdate(blog.category, {
          $inc: { blogsCount: 1 },
        });
      }
    }

    res.json({
      message: 'Blog updated',
      blog,
    });
  } catch (error) {
    console.error('Update blog error:', error);
    res.status(500).json({ message: 'Error updating blog' });
  }
};

exports.deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findById(id);

    if (!blog) {
      res.status(404).json({ message: 'Blog not found' });
      return;
    }

    // Check ownership
    if (blog.author.toString() !== req.userId && req.user?.role !== 'admin') {
      res.status(403).json({ message: 'Not authorized to delete this blog' });
      return;
    }

    await blog.deleteOne();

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

    // Delete related likes and favorites
    await Promise.all([
      Like.deleteMany({ blog: id }),
      Favorite.deleteMany({ blog: id }),
    ]);

    res.json({ message: 'Blog deleted' });
  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({ message: 'Error deleting blog' });
  }
};

exports.likeBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findById(id);

    if (!blog || blog.status !== 'published') {
      res.status(404).json({ message: 'Blog not found' });
      return;
    }

    // Check if already liked
    const existingLike = await Like.findOne({ user: req.userId, blog: id });

    if (existingLike) {
      // Unlike
      await existingLike.deleteOne();
      await Blog.findByIdAndUpdate(id, { $inc: { 'stats.likes': -1 } });
      res.json({ message: 'Blog unliked', liked: false });
    } else {
      // Like
      await Like.create({ user: req.userId, blog: id });
      await Blog.findByIdAndUpdate(id, { $inc: { 'stats.likes': 1 } });

      // Notify blog author
      await notifyBlogLike(req.userId, id, blog.author.toString());

      res.json({ message: 'Blog liked', liked: true });
    }
  } catch (error) {
    console.error('Like blog error:', error);
    res.status(500).json({ message: 'Error liking blog' });
  }
};

exports.favoriteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findById(id);

    if (!blog || blog.status !== 'published') {
      res.status(404).json({ message: 'Blog not found' });
      return;
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({
      user: req.userId,
      blog: id,
    });

    if (existingFavorite) {
      // Remove from favorites
      await existingFavorite.deleteOne();
      await Blog.findByIdAndUpdate(id, { $inc: { 'stats.favorites': -1 } });
      res.json({ message: 'Removed from favorites', favorited: false });
    } else {
      // Add to favorites
      await Favorite.create({ user: req.userId, blog: id });
      await Blog.findByIdAndUpdate(id, { $inc: { 'stats.favorites': 1 } });
      res.json({ message: 'Added to favorites', favorited: true });
    }
  } catch (error) {
    console.error('Favorite blog error:', error);
    res.status(500).json({ message: 'Error favoriting blog' });
  }
};

exports.getFeed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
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
    const limit = parseInt(req.query.limit) || 10;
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
    const limit = parseInt(req.query.limit) || 10;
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
