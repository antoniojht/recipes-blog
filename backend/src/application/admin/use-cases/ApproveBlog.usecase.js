const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError, AuthorizationError } = require('../../shared/errors');

/**
 * Approve Blog Use Case
 *
 * Allows an admin to approve a pending blog.
 * Changes status to 'published' and publishes BlogApproved event.
 */
class ApproveBlogUseCase extends IUseCase {
  constructor(blogRepository, eventBus, transactionManager) {
    super();
    this.blogRepository = blogRepository;
    this.eventBus = eventBus;
    this.transactionManager = transactionManager;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.blogId - Blog ID to approve
   * @param {string} input.adminId - Admin user ID performing the action
   * @param {string} input.adminRole - Role of the user (must be 'admin')
   * @returns {Promise<Object>}
   */
  async execute(input) {
    const { blogId, adminId, adminRole } = input;

    // Authorization check
    if (adminRole !== 'admin') {
      throw new AuthorizationError('Only admins can approve blogs');
    }

    // Find blog
    const blog = await this.blogRepository.findById(blogId);

    if (!blog) {
      throw new NotFoundError(`Blog not found: ${blogId}`, 'Blog');
    }

    // Approve blog (domain method enforces business rules)
    const event = blog.approve(adminId);

    // Save
    const savedBlog = await this.blogRepository.save(blog);

    // Publish event
    await this.eventBus.publish(event);

    return {
      message: 'Blog approved successfully',
      blog: savedBlog.toPlainObject(),
    };
  }
}

module.exports = ApproveBlogUseCase;
