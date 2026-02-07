const IUseCase = require('../../shared/interfaces/IUseCase');
const BlogMapper = require('../mappers/BlogMapper');

/**
 * Get Blogs List Use Case
 *
 * Retrieves a paginated list of blogs with filters.
 */
class GetBlogsListUseCase extends IUseCase {
  constructor(blogRepository) {
    super();
    this.blogRepository = blogRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.status - Filter by status
   * @param {string} input.authorId - Filter by author
   * @param {string} input.category - Filter by category
   * @param {string} input.search - Text search
   * @param {string[]} input.tags - Filter by tags
   * @param {number} input.page - Page number
   * @param {number} input.limit - Items per page
   * @param {string} input.sort - Sort field
   * @param {string} input.order - Sort order
   * @returns {Promise<{blogs: BlogResponseDto[], pagination: Object}>}
   */
  async execute(input) {
    const {
      status,
      authorId,
      category,
      search,
      tags,
      page = 1,
      limit = 10,
      sort = 'createdAt',
      order = 'desc',
    } = input;

    // Build filters
    const filters = {};

    if (status) {
      filters.status = status;
    }

    if (authorId) {
      filters.authorId = authorId;
    }

    if (category) {
      filters.category = category;
    }

    if (search) {
      filters.search = search;
    }

    if (tags && tags.length > 0) {
      filters.tags = tags;
    }

    // Build options
    const options = {
      page: Math.max(1, parseInt(page, 10)),
      limit: Math.min(100, Math.max(1, parseInt(limit, 10))), // Cap at 100
      sort,
      order,
    };

    // Fetch from repository
    const result = await this.blogRepository.findMany(filters, options);

    // Return DTO
    return BlogMapper.toPaginatedDto(result);
  }
}

module.exports = GetBlogsListUseCase;
