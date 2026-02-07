const { Like } = require('../../../../models/Like');
const { Favorite } = require('../../../../models/Favorite');
const { Blog } = require('../../../../models/Blog');

/**
 * Engagement Repository - Mongoose Implementation
 *
 * Handles engagement-related persistence operations (likes, favorites, views).
 * Follows Repository pattern to abstract database operations from business logic.
 */
class MongoEngagementRepository {
  /**
   * Find like by user and blog
   */
  async findLike(userId, blogId) {
    return Like.findOne({ user: userId, blog: blogId });
  }

  /**
   * Create a like
   */
  async createLike(userId, blogId) {
    return Like.create({ user: userId, blog: blogId });
  }

  /**
   * Delete a like
   */
  async deleteLike(userId, blogId) {
    return Like.deleteOne({ user: userId, blog: blogId });
  }

  /**
   * Find favorite by user and blog
   */
  async findFavorite(userId, blogId) {
    return Favorite.findOne({ user: userId, blog: blogId });
  }

  /**
   * Create a favorite
   */
  async createFavorite(userId, blogId) {
    return Favorite.create({ user: userId, blog: blogId });
  }

  /**
   * Delete a favorite
   */
  async deleteFavorite(userId, blogId) {
    return Favorite.deleteOne({ user: userId, blog: blogId });
  }

  /**
   * Get user's favorited blogs with pagination
   */
  async findFavoritesByUser(userId, { skip = 0, limit = 10 }) {
    const favorites = await Favorite.find({ user: userId })
      .populate({
        path: 'blog',
        match: { status: 'published' }, // Only published blogs
        populate: {
          path: 'author',
          select: 'username profile.displayName profile.avatar',
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Filter out null blogs (unpublished or deleted)
    return favorites
      .filter(f => f.blog !== null)
      .map(f => f.blog);
  }

  /**
   * Count user's favorites
   */
  async countFavoritesByUser(userId) {
    // Count only favorites where the blog exists and is published
    const favorites = await Favorite.find({ user: userId })
      .populate({
        path: 'blog',
        match: { status: 'published' },
        select: '_id',
      })
      .lean();

    return favorites.filter(f => f.blog !== null).length;
  }

  /**
   * Increment blog views
   */
  async incrementViews(blogId) {
    return Blog.findByIdAndUpdate(
      blogId,
      { $inc: { 'stats.views': 1 } },
      { new: true }
    );
  }

  /**
   * Increment blog likes count
   */
  async incrementLikes(blogId) {
    return Blog.findByIdAndUpdate(
      blogId,
      { $inc: { 'stats.likes': 1 } },
      { new: true }
    );
  }

  /**
   * Decrement blog likes count
   */
  async decrementLikes(blogId) {
    return Blog.findByIdAndUpdate(
      blogId,
      { $inc: { 'stats.likes': -1 } },
      { new: true }
    );
  }

  /**
   * Increment blog favorites count
   */
  async incrementFavorites(blogId) {
    return Blog.findByIdAndUpdate(
      blogId,
      { $inc: { 'stats.favorites': 1 } },
      { new: true }
    );
  }

  /**
   * Decrement blog favorites count
   */
  async decrementFavorites(blogId) {
    return Blog.findByIdAndUpdate(
      blogId,
      { $inc: { 'stats.favorites': -1 } },
      { new: true }
    );
  }

  /**
   * Check if user has liked a blog
   */
  async hasUserLikedBlog(userId, blogId) {
    const like = await this.findLike(userId, blogId);
    return !!like;
  }

  /**
   * Check if user has favorited a blog
   */
  async hasUserFavoritedBlog(userId, blogId) {
    const favorite = await this.findFavorite(userId, blogId);
    return !!favorite;
  }

  /**
   * Check if user has liked a comment
   */
  async hasUserLikedComment(userId, commentId) {
    const like = await Like.findOne({ user: userId, comment: commentId });
    return !!like;
  }

  /**
   * Find comment like by user and comment
   */
  async findCommentLike(userId, commentId) {
    return Like.findOne({ user: userId, comment: commentId });
  }

  /**
   * Create a comment like
   */
  async createCommentLike(userId, commentId) {
    return Like.create({ user: userId, comment: commentId });
  }

  /**
   * Delete a comment like by ID
   */
  async deleteCommentLike(likeId) {
    return Like.findByIdAndDelete(likeId);
  }

  /**
   * Delete all likes for a blog (used when deleting blog)
   */
  async deleteAllBlogLikes(blogId) {
    return Like.deleteMany({ blog: blogId });
  }

  /**
   * Delete all favorites for a blog (used when deleting blog)
   */
  async deleteAllBlogFavorites(blogId) {
    return Favorite.deleteMany({ blog: blogId });
  }
}

module.exports = MongoEngagementRepository;
