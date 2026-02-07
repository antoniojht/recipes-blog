const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError } = require('../../shared/errors');
const UserMapper = require('../mappers/UserMapper');

/**
 * Get User Profile Use Case
 *
 * Retrieves a user's public profile by username.
 */
class GetUserProfileUseCase extends IUseCase {
  constructor(userRepository) {
    super();
    this.userRepository = userRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.username - Username to lookup
   * @returns {Promise<UserResponseDto>}
   */
  async execute(input) {
    const { username } = input;

    // Find user by username
    const user = await this.userRepository.findByUsername(username);

    if (!user) {
      throw new NotFoundError(`User not found: ${username}`, 'User');
    }

    // Return DTO (excludes sensitive data)
    return UserMapper.toDto(user);
  }
}

module.exports = GetUserProfileUseCase;
