/**
 * Blog Service
 * Handles blog business logic and file management
 * Follows Single Responsibility Principle (SRP)
 */

const blogRepository = require('../repositories/blog.repository');
const userRepository = require('../repositories/user.repository');
const { Category } = require('../models/Category');
const { Like } = require('../models/Like');
const { Favorite } = require('../models/Favorite');
const { deleteImage } = require('../config/cloudinary');
const {
  notifyBlogLike,
  notifyFollowersNewBlog,
} = require('./notification.service');

// Simple HTML sanitization helper
const sanitizeHTML = (text) => {
  if (!text) return text;
  return text
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/<iframe[^>]*>.*?<\/iframe>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
};

class BlogService {
  /**
   * Get paginated blogs with filters
   */
  async getBlogs(filters = {}, page = 1, limit = 10, sort = 'recent') {
    const skip = (page - 1) * limit;
    const query = { status: 'published' };

    // Apply filters
    if (filters.category) {
      const cat = await Category.findOne({ slug: filters.category });
      if (cat) query.category = cat._id;
    }

    if (filters.tag) {
      query.tags = filters.tag;
    }

    if (filters.difficulty) {
      query['recipe.difficulty'] = filters.difficulty;
    }

    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    // Sort options
    let sortOption = { publishedAt: -1 };
    if (sort === 'popular') {
      sortOption = { 'stats.views': -1 };
    } else if (sort === 'likes') {
      sortOption = { 'stats.likes': -1 };
    }

    const { items: blogs, total } = await blogRepository.findAndCount(query, {
      skip,
      limit,
      sort: sortOption,
      select: 'title slug excerpt featuredImage recipe.prepTime recipe.cookTime recipe.difficulty stats tags publishedAt',
    });

    return {
      blogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get blog by slug
   */
  async getBlogBySlug(slug, userId = null) {
    const blog = await blogRepository.findBySlug(slug);

    if (!blog) {
      throw {
        statusCode: 404,
        message: 'Blog not found',
      };
    }

    // Check if user can view this blog
    const isAuthor = userId && blog.author._id.toString() === userId;
    const isPublished = blog.status === 'published';

    if (!isPublished && !isAuthor) {
      throw {
        statusCode: 404,
        message: 'Blog not found',
      };
    }

    // Increment view count
    await blogRepository.incrementStats(blog._id, { 'stats.views': 1 });

    // Check if user has liked/favorited
    let hasLiked = false;
    let hasFavorited = false;

    if (userId) {
      const [like, favorite] = await Promise.all([
        Like.findOne({ user: userId, blog: blog._id }),
        Favorite.findOne({ user: userId, blog: blog._id }),
      ]);
      hasLiked = !!like;
      hasFavorited = !!favorite;
    }

    return {
      ...blog.toObject(),
      hasLiked,
      hasFavorited,
    };
  }

  /**
   * Create new blog
   */
  async createBlog(userId, blogData) {
    const { title, content, excerpt, featuredImage, recipe, category, tags, status } = blogData;

    // Sanitize HTML content
    const sanitizedContent = sanitizeHTML(content);
    const sanitizedExcerpt = sanitizeHTML(excerpt);

    // Validate recipe arrays if provided
    if (recipe) {
      if (recipe.ingredients && recipe.ingredients.length === 0) {
        throw {
          statusCode: 400,
          message: 'Recipe must have at least one ingredient',
        };
      }
      if (recipe.instructions && recipe.instructions.length === 0) {
        throw {
          statusCode: 400,
          message: 'Recipe must have at least one instruction step',
        };
      }
    }

    // Validate category if provided
    if (category) {
      const cat = await Category.findById(category);
      if (!cat) {
        throw {
          statusCode: 400,
          message: 'Invalid category',
        };
      }
    }

    const blog = await blogRepository.create({
      author: userId,
      title,
      content: sanitizedContent,
      excerpt: sanitizedExcerpt,
      featuredImage,
      recipe,
      category,
      tags,
      status: status === 'pending' ? 'pending' : 'draft',
    });

    // Update user's blog count
    await userRepository.incrementStats(userId, { 'stats.blogsCount': 1 });

    // Update category blog count
    if (category && blog.status === 'published') {
      await Category.findByIdAndUpdate(category, {
        $inc: { blogsCount: 1 },
      });
    }

    return blog;
  }

  /**
   * Update blog
   */
  async updateBlog(blogId, userId, updates, isAdmin = false) {
    const blog = await blogRepository.findById(blogId, false);

    if (!blog) {
      throw {
        statusCode: 404,
        message: 'Blog not found',
      };
    }

    // Check ownership
    if (blog.author.toString() !== userId && !isAdmin) {
      throw {
        statusCode: 403,
        message: 'Not authorized to edit this blog',
      };
    }

    const oldCategory = blog.category;
    const oldStatus = blog.status;

    // Sanitize HTML fields
    if (updates.content) {
      updates.content = sanitizeHTML(updates.content);
    }
    if (updates.excerpt) {
      updates.excerpt = sanitizeHTML(updates.excerpt);
    }

    // Validate recipe arrays if provided
    if (updates.recipe) {
      if (updates.recipe.ingredients && updates.recipe.ingredients.length === 0) {
        throw {
          statusCode: 400,
          message: 'Recipe must have at least one ingredient',
        };
      }
      if (updates.recipe.instructions && updates.recipe.instructions.length === 0) {
        throw {
          statusCode: 400,
          message: 'Recipe must have at least one instruction step',
        };
      }
    }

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

    const updateData = {};
    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        updateData[field] = updates[field];
      }
    });

    // Handle status change (user can only change to draft or pending)
    if (updates.status && ['draft', 'pending'].includes(updates.status)) {
      updateData.status = updates.status;
    }

    const updatedBlog = await blogRepository.updateById(blogId, updateData);

    // Update category counts if changed
    if (updatedBlog.category?.toString() !== oldCategory?.toString()) {
      if (oldCategory && oldStatus === 'published') {
        await Category.findByIdAndUpdate(oldCategory, {
          $inc: { blogsCount: -1 },
        });
      }
      if (updatedBlog.category && updatedBlog.status === 'published') {
        await Category.findByIdAndUpdate(updatedBlog.category, {
          $inc: { blogsCount: 1 },
        });
      }
    }

    return updatedBlog;
  }

  /**
   * Delete blog and associated resources
   */
  async deleteBlog(blogId, userId, isAdmin = false) {
    const blog = await blogRepository.findById(blogId, false);

    if (!blog) {
      throw {
        statusCode: 404,
        message: 'Blog not found',
      };
    }

    // Check ownership
    if (blog.author.toString() !== userId && !isAdmin) {
      throw {
        statusCode: 403,
        message: 'Not authorized to delete this blog',
      };
    }

    // Delete featured image from Cloudinary if exists
    if (blog.featuredImage && blog.featuredImage.includes('cloudinary.com')) {
      try {
        const publicIdMatch = blog.featuredImage.match(/\/([^\/]+)\.[^.]+$/);
        if (publicIdMatch) {
          const publicId = `mikitchen/${publicIdMatch[1]}`;
          await deleteImage(publicId);
        }
      } catch (error) {
        console.error('Error deleting image from Cloudinary:', error);
        // Continue with blog deletion even if image deletion fails
      }
    }

    await blogRepository.deleteById(blogId);

    // Update user's blog count
    await userRepository.incrementStats(blog.author, { 'stats.blogsCount': -1 });

    // Update category count
    if (blog.category && blog.status === 'published') {
      await Category.findByIdAndUpdate(blog.category, {
        $inc: { blogsCount: -1 },
      });
    }

    // Delete related likes and favorites
    await Promise.all([
      Like.deleteMany({ blog: blogId }),
      Favorite.deleteMany({ blog: blogId }),
    ]);
  }

  /**
   * Toggle like on blog
   */
  async toggleLike(blogId, userId) {
    const blog = await blogRepository.findById(blogId, false);

    if (!blog || blog.status !== 'published') {
      throw {
        statusCode: 404,
        message: 'Blog not found',
      };
    }

    // Check if already liked
    const existingLike = await Like.findOne({ user: userId, blog: blogId });

    if (existingLike) {
      // Unlike
      await existingLike.deleteOne();
      await blogRepository.incrementStats(blogId, { 'stats.likes': -1 });
      return { liked: false };
    } else {
      // Like
      await Like.create({ user: userId, blog: blogId });
      await blogRepository.incrementStats(blogId, { 'stats.likes': 1 });

      // Notify blog author
      await notifyBlogLike(userId, blogId, blog.author.toString());

      return { liked: true };
    }
  }

  /**
   * Toggle favorite on blog
   */
  async toggleFavorite(blogId, userId) {
    const blog = await blogRepository.findById(blogId, false);

    if (!blog || blog.status !== 'published') {
      throw {
        statusCode: 404,
        message: 'Blog not found',
      };
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({
      user: userId,
      blog: blogId,
    });

    if (existingFavorite) {
      // Remove from favorites
      await existingFavorite.deleteOne();
      await blogRepository.incrementStats(blogId, { 'stats.favorites': -1 });
      return { favorited: false };
    } else {
      // Add to favorites
      await Favorite.create({ user: userId, blog: blogId });
      await blogRepository.incrementStats(blogId, { 'stats.favorites': 1 });
      return { favorited: true };
    }
  }
}

module.exports = new BlogService();
