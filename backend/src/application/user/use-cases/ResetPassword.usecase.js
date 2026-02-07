const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError, ValidationError } = require('../../shared/errors');
const crypto = require('crypto');

/**
 * Reset Password Use Case
 *
 * Resets user password using a valid reset token.
 * Validates token expiry and invalidates it after use.
 */
class ResetPasswordUseCase extends IUseCase {
  constructor(userRepository, eventBus) {
    super();
    this.userRepository = userRepository;
    this.eventBus = eventBus;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.token - Reset token from email
   * @param {string} input.newPassword - New password
   * @returns {Promise<{message: string}>}
   */
  async execute(input) {
    const { token, newPassword } = input;

    // Validate password
    if (!newPassword || newPassword.length < 8) {
      throw new ValidationError('Password must be at least 8 characters long', 'password');
    }

    // Hash the token to compare with stored hash
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Find user with valid token
    const { User } = require('../../../models/User');
    const user = await User.findOne({
      resetPasswordToken: resetTokenHash,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      throw new ValidationError('Invalid or expired reset token', 'token');
    }

    // Update password (mongoose middleware will hash it)
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    // TODO: Publish PasswordReset event
    // await this.eventBus.publish(new PasswordReset(user._id.toString()));

    return {
      message: 'Password has been reset successfully',
    };
  }
}

module.exports = ResetPasswordUseCase;
