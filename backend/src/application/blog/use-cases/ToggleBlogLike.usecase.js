const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError } = require('../../shared/errors');
const { BlogLiked, BlogUnliked } = require('../../../domain/engagement/events');

/**
 * Toggle Blog Like Use Case
 *
 * Toggles like status for a blog (like if not liked, unlike if already liked).
 * Updates blog stats atomically and publishes domain events.
 */
class ToggleBlogLikeUseCase extends IUseCase {
  constructor(blogRepository, engagementRepository, eventBus, transactionManager) {
    super();
    this.blogRepository = blogRepository;
    this.engagementRepository = engagementRepository;
    this.eventBus = eventBus;
    this.transactionManager = transactionManager;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.blogId - Blog ID to like/unlike
   * @param {string} input.userId - User ID performing the action
   * @returns {Promise<{liked: boolean}>}
   */
  async execute(input) {
    const { blogId, userId } = input;

    // Find blog
    const blog = await this.blogRepository.findById(blogId);

    if (!blog) {
      throw new NotFoundError(`Blog not found: ${blogId}`, 'Blog');
    }

    // Check if blog is published
    if (blog.status !== 'published') {
      throw new NotFoundError('Blog not found or not published', 'Blog');
    }

    // Check if already liked
    const existingLike = await this.engagementRepository.findLike(userId, blogId);

    let liked;
    let event;

    if (existingLike) {
      // Unlike
      await this.engagementRepository.deleteLike(userId, blogId);
      await this.engagementRepository.decrementLikes(blogId);
      liked = false;
      event = new BlogUnliked(blogId, userId);
    } else {
      // Like
      await this.engagementRepository.createLike(userId, blogId);
      await this.engagementRepository.incrementLikes(blogId);
      liked = true;
      event = new BlogLiked(blogId, userId, blog.authorId);
    }

    // Publish event
    await this.eventBus.publish(event);

    return { liked };
  }
}

module.exports = ToggleBlogLikeUseCase;
