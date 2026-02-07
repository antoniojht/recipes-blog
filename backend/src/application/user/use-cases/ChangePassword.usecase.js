const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError } = require('../../shared/errors');

/**
 * Change Password Use Case
 *
 * Allows a user to change their password.
 */
class ChangePasswordUseCase extends IUseCase {
  constructor(userRepository) {
    super();
    this.userRepository = userRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - User ID
   * @param {string} input.oldPassword - Current password
   * @param {string} input.newPassword - New password
   * @returns {Promise<{success: boolean}>}
   */
  async execute(input) {
    const { userId, oldPassword, newPassword } = input;

    // Find user
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError('User not found', 'User');
    }

    // Change password (validates old password)
    await user.changePassword(oldPassword, newPassword);

    // Save
    await this.userRepository.save(user);

    return { success: true };
  }
}

module.exports = ChangePasswordUseCase;
