const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError } = require('../../shared/errors');
const crypto = require('crypto');

/**
 * Forgot Password Use Case
 *
 * Generates a password reset token and sends it via email.
 * Token expires after 1 hour.
 */
class ForgotPasswordUseCase extends IUseCase {
  constructor(userRepository, eventBus) {
    super();
    this.userRepository = userRepository;
    this.eventBus = eventBus;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.email - User email
   * @returns {Promise<{message: string}>}
   */
  async execute(input) {
    const { email } = input;

    // Find user by email
    const user = await this.userRepository.findByEmail(email);

    // Don't reveal if user exists (security best practice)
    if (!user) {
      return {
        message: 'If the email exists, a password reset link has been sent',
      };
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Set token expiry (1 hour from now)
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

    // Save hashed token to user
    const { User } = require('../../../models/User');
    await User.findByIdAndUpdate(user.id, {
      resetPasswordToken: resetTokenHash,
      resetPasswordExpires: resetTokenExpiry,
    });

    // TODO: Publish PasswordResetRequested event
    // The event handler should send the email with the reset link
    // await this.eventBus.publish(new PasswordResetRequested(user.id, resetToken));

    // For now, return the token (in production, this should be sent via email)
    console.log(`Password reset token for ${email}: ${resetToken}`);

    return {
      message: 'If the email exists, a password reset link has been sent',
      // Remove this in production:
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined,
    };
  }
}

module.exports = ForgotPasswordUseCase;
