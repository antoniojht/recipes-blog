const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError } = require('../../shared/errors');

/**
 * Logout User Use Case
 *
 * Revokes the user's refresh token (logout).
 */
class LogoutUserUseCase extends IUseCase {
  constructor(userRepository) {
    super();
    this.userRepository = userRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - User ID
   * @returns {Promise<{success: boolean}>}
   */
  async execute(input) {
    const { userId } = input;

    // Find user
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError('User not found', 'User');
    }

    // Clear refresh token
    user.clearRefreshToken();

    // Save
    await this.userRepository.save(user);

    return { success: true };
  }
}

module.exports = LogoutUserUseCase;
