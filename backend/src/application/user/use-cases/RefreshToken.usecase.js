const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError, AuthorizationError } = require('../../shared/errors');
const AuthResponseDto = require('../dto/AuthResponseDto');
const { generateTokens, verifyRefreshToken } = require('../../../utils/jwt');

/**
 * Refresh Token Use Case
 *
 * Generates new access and refresh tokens from a valid refresh token.
 */
class RefreshTokenUseCase extends IUseCase {
  constructor(userRepository) {
    super();
    this.userRepository = userRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.refreshToken - Current refresh token
   * @returns {Promise<AuthResponseDto>}
   */
  async execute(input) {
    const { refreshToken } = input;

    // Verify refresh token
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch (error) {
      throw new AuthorizationError('Invalid or expired refresh token');
    }

    // Find user by refresh token
    const user = await this.userRepository.findByRefreshToken(refreshToken);

    if (!user) {
      throw new NotFoundError('User not found or token has been revoked', 'User');
    }

    // Check if user is still active
    if (!user.isActive()) {
      throw new AuthorizationError('Account is suspended or banned');
    }

    // Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(
      user.id,
      user.role.toString()
    );

    // Update refresh token in user
    user.setRefreshToken(newRefreshToken);

    // Save updated user
    const updatedUser = await this.userRepository.save(user);

    // Return auth response
    return new AuthResponseDto(updatedUser, accessToken, newRefreshToken);
  }
}

module.exports = RefreshTokenUseCase;
