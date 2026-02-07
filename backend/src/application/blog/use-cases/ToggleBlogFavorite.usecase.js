const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError } = require('../../shared/errors');
const { BlogFavorited, BlogUnfavorited } = require('../../../domain/engagement/events');

/**
 * Toggle Blog Favorite Use Case
 *
 * Toggles favorite status for a blog (favorite if not favorited, unfavorite if already favorited).
 * Updates user favorites list and publishes domain events.
 */
class ToggleBlogFavoriteUseCase extends IUseCase {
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
   * @param {string} input.blogId - Blog ID to favorite/unfavorite
   * @param {string} input.userId - User ID performing the action
   * @returns {Promise<{favorited: boolean}>}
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

    // Check if already favorited
    const existingFavorite = await this.engagementRepository.findFavorite(userId, blogId);

    let favorited;
    let event;

    if (existingFavorite) {
      // Unfavorite
      await this.engagementRepository.deleteFavorite(userId, blogId);
      await this.engagementRepository.decrementFavorites(blogId);
      favorited = false;
      event = new BlogUnfavorited(blogId, userId);
    } else {
      // Favorite
      await this.engagementRepository.createFavorite(userId, blogId);
      await this.engagementRepository.incrementFavorites(blogId);
      favorited = true;
      event = new BlogFavorited(blogId, userId, blog.authorId);
    }

    // Publish event
    await this.eventBus.publish(event);

    return { favorited };
  }
}

module.exports = ToggleBlogFavoriteUseCase;
