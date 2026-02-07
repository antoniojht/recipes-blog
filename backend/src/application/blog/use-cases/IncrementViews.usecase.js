const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError } = require('../../shared/errors');

/**
 * Increment Views Use Case
 *
 * Increments the view count for a blog post.
 * Can be called without authentication (anonymous views).
 */
class IncrementViewsUseCase extends IUseCase {
  constructor(engagementRepository, blogRepository) {
    super();
    this.engagementRepository = engagementRepository;
    this.blogRepository = blogRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.blogId - Blog ID to increment views
   * @returns {Promise<{views: number}>}
   */
  async execute(input) {
    const { blogId } = input;

    // Verify blog exists
    const blog = await this.blogRepository.findById(blogId);

    if (!blog) {
      throw new NotFoundError(`Blog not found: ${blogId}`, 'Blog');
    }

    // Only increment views for published blogs
    if (blog.status !== 'published') {
      return { views: blog.stats.views };
    }

    // Increment views
    const updatedBlog = await this.engagementRepository.incrementViews(blogId);

    return {
      views: updatedBlog.stats.views,
    };
  }
}

module.exports = IncrementViewsUseCase;
