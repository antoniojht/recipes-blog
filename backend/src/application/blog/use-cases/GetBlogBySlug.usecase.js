const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError } = require('../../shared/errors');
const BlogMapper = require('../mappers/BlogMapper');

/**
 * Get Blog By Slug Use Case
 *
 * Retrieves a blog by its slug and increments view count.
 */
class GetBlogBySlugUseCase extends IUseCase {
  constructor(blogRepository) {
    super();
    this.blogRepository = blogRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.slug - Blog slug
   * @param {string} input.userId - Current user ID (optional, for authorization)
   * @param {string} input.userRole - Current user role (optional)
   * @returns {Promise<BlogResponseDto>}
   */
  async execute(input) {
    const { slug, userId, userRole } = input;

    // Find blog by slug
    const blog = await this.blogRepository.findBySlug(slug);

    if (!blog) {
      throw new NotFoundError(`Blog not found: ${slug}`, 'Blog');
    }

    // Check visibility
    // Only published blogs are visible to everyone
    // Draft/pending/rejected blogs are only visible to author and admin
    if (!blog.isVisibleToPublic()) {
      const isAuthor = userId && blog.authorId === userId;
      const isAdmin = userRole === 'admin';

      if (!isAuthor && !isAdmin) {
        throw new NotFoundError(`Blog not found: ${slug}`, 'Blog');
      }
    }

    // Increment view count asynchronously (fire and forget)
    // Only for published blogs
    if (blog.isPublished()) {
      this.blogRepository.incrementViews(blog.id).catch((err) => {
        console.error('Failed to increment views:', err);
      });
    }

    // Return DTO
    return BlogMapper.toDto(blog);
  }
}

module.exports = GetBlogBySlugUseCase;
