const BlogResponseDto = require('../dto/BlogResponseDto');

/**
 * Application layer mapper for Blog aggregate
 * Converts between domain objects and DTOs
 */
class BlogMapper {
  /**
   * Convert Blog aggregate to response DTO
   */
  static toDto(blog) {
    return new BlogResponseDto(blog);
  }

  /**
   * Convert array of Blog aggregates to response DTOs
   */
  static toListDto(blogs) {
    return blogs.map((blog) => this.toDto(blog));
  }

  /**
   * Convert paginated result to DTO
   */
  static toPaginatedDto(result) {
    return {
      blogs: this.toListDto(result.blogs),
      pagination: {
        total: result.total,
        page: result.page,
        totalPages: result.totalPages,
      },
    };
  }
}

module.exports = BlogMapper;
