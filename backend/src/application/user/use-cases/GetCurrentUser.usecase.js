const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError } = require('../../shared/errors');
const UserMapper = require('../mappers/UserMapper');

/**
 * Get Current User Use Case
 *
 * Retrieves the currently authenticated user by their ID.
 */
class GetCurrentUserUseCase extends IUseCase {
  constructor(userRepository) {
    super();
    this.userRepository = userRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - User ID from JWT
   * @returns {Promise<UserResponseDto>}
   */
  async execute(input) {
    const { userId } = input;

    // Find user by ID
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError('User not found', 'User');
    }

    // Return DTO (excludes sensitive data)
    return UserMapper.toDto(user);
  }
}

module.exports = GetCurrentUserUseCase;
