const UserResponseDto = require('../dto/UserResponseDto');

/**
 * Application layer mapper for User aggregate
 * Converts between domain objects and DTOs
 */
class UserMapper {
  /**
   * Convert User aggregate to response DTO
   */
  static toDto(user) {
    return new UserResponseDto(user);
  }

  /**
   * Convert array of User aggregates to response DTOs
   */
  static toListDto(users) {
    return users.map((user) => this.toDto(user));
  }

  /**
   * Convert paginated result to DTO
   */
  static toPaginatedDto(result) {
    return {
      users: this.toListDto(result.users),
      pagination: {
        total: result.total,
        page: result.page,
        totalPages: result.totalPages,
      },
    };
  }
}

module.exports = UserMapper;
