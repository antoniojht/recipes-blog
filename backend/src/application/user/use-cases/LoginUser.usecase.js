const IUseCase = require('../../shared/interfaces/IUseCase');
const { InvalidCredentialsError, UserNotFoundError } = require('../../../domain/user/errors');
const AuthResponseDto = require('../dto/AuthResponseDto');
const { generateTokens } = require('../../../utils/jwt');

/**
 * Login User Use Case
 *
 * Authenticates a user and returns JWT tokens.
 */
class LoginUserUseCase extends IUseCase {
  constructor(userRepository) {
    super();
    this.userRepository = userRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.email - User email
   * @param {string} input.password - Password (plaintext)
   * @returns {Promise<AuthResponseDto>}
   */
  async execute(input) {
    const { email, password } = input;

    // Find user by email
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new InvalidCredentialsError();
    }

    // Verify password (also checks if account is suspended)
    const isValid = await user.verifyPassword(password);

    if (!isValid) {
      throw new InvalidCredentialsError();
    }

    // Generate JWT tokens
    const { accessToken, refreshToken } = generateTokens(
      user.id,
      user.role.toString()
    );

    // Set refresh token in user
    user.setRefreshToken(refreshToken);

    // Save updated user
    const updatedUser = await this.userRepository.save(user);

    // Return auth response
    return new AuthResponseDto(updatedUser, accessToken, refreshToken);
  }
}

module.exports = LoginUserUseCase;
