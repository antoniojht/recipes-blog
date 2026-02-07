const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError, AuthorizationError } = require('../../shared/errors');

/**
 * Delete Blog Use Case
 *
 * Deletes a blog and all related engagement data (likes, favorites).
 * Only author can delete their own draft blogs.
 * Admin can delete any blog.
 */
class DeleteBlogUseCase extends IUseCase {
  constructor(blogRepository, engagementRepository) {
    super();
    this.blogRepository = blogRepository;
    this.engagementRepository = engagementRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.blogId - Blog ID to delete
   * @param {string} input.userId - Current user ID
   * @param {string} input.userRole - Current user role
   * @returns {Promise<{success: boolean}>}
   */
  async execute(input) {
    const { blogId, userId, userRole } = input;

    // Find blog
    const blog = await this.blogRepository.findById(blogId);

    if (!blog) {
      throw new NotFoundError(`Blog not found: ${blogId}`, 'Blog');
    }

    // Check authorization
    if (!blog.canBeDeletedBy(userId, userRole)) {
      throw new AuthorizationError('You are not authorized to delete this blog');
    }

    // Delete all related engagement data
    await Promise.all([
      this.engagementRepository.deleteAllBlogLikes(blogId),
      this.engagementRepository.deleteAllBlogFavorites(blogId),
    ]);

    // Delete from repository
    await this.blogRepository.delete(blogId);

    return { success: true };
  }
}

module.exports = DeleteBlogUseCase;
