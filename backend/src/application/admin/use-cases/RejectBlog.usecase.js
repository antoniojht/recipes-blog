const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError, AuthorizationError, ValidationError } = require('../../shared/errors');

/**
 * Reject Blog Use Case
 *
 * Allows an admin to reject a pending blog.
 * Changes status to 'rejected' and publishes BlogRejected event.
 */
class RejectBlogUseCase extends IUseCase {
  constructor(blogRepository, eventBus, transactionManager) {
    super();
    this.blogRepository = blogRepository;
    this.eventBus = eventBus;
    this.transactionManager = transactionManager;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.blogId - Blog ID to reject
   * @param {string} input.adminId - Admin user ID performing the action
   * @param {string} input.adminRole - Role of the user (must be 'admin')
   * @param {string} input.reason - Reason for rejection (optional)
   * @returns {Promise<Object>}
   */
  async execute(input) {
    const { blogId, adminId, adminRole, reason = null } = input;

    // Authorization check
    if (adminRole !== 'admin') {
      throw new AuthorizationError('Only admins can reject blogs');
    }

    // Find blog
    const blog = await this.blogRepository.findById(blogId);

    if (!blog) {
      throw new NotFoundError(`Blog not found: ${blogId}`, 'Blog');
    }

    // Reject blog (domain method enforces business rules)
    const event = blog.reject(adminId, reason);

    // Save
    const savedBlog = await this.blogRepository.save(blog);

    // Publish event
    await this.eventBus.publish(event);

    return {
      message: 'Blog rejected successfully',
      blog: savedBlog.toPlainObject(),
    };
  }
}

module.exports = RejectBlogUseCase;
