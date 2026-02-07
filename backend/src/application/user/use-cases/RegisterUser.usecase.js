const IUseCase = require('../../shared/interfaces/IUseCase');
const User = require('../../../domain/user/aggregates/User.aggregate');
const { DuplicateUserError } = require('../../../domain/user/errors');
const AuthResponseDto = require('../dto/AuthResponseDto');
const { generateTokens } = require('../../../utils/jwt');

/**
 * Register User Use Case
 *
 * Creates a new user account.
 * Business rules enforced by User aggregate.
 */
class RegisterUserUseCase extends IUseCase {
  constructor(userRepository, eventBus) {
    super();
    this.userRepository = userRepository;
    this.eventBus = eventBus;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.email - User email
   * @param {string} input.username - Username
   * @param {string} input.password - Password (plaintext)
   * @returns {Promise<AuthResponseDto>}
   */
  async execute(input) {
    const { email, username, password } = input;

    // Check if email already exists
    const emailExists = await this.userRepository.existsByEmail(email);
    if (emailExists) {
      throw new DuplicateUserError('email', email);
    }

    // Check if username already exists
    const usernameExists = await this.userRepository.existsByUsername(username);
    if (usernameExists) {
      throw new DuplicateUserError('username', username);
    }

    // Create user aggregate (enforces business rules)
    const { user, event } = await User.create({
      email,
      username,
      password,
    });

    // Generate JWT tokens
    const { accessToken, refreshToken } = generateTokens(
      user.id,
      user.role.toString()
    );

    // Set refresh token in user
    user.setRefreshToken(refreshToken);

    // Save to repository
    const savedUser = await this.userRepository.save(user);

    // Publish domain event
    await this.eventBus.publish(event);

    // Return auth response
    return new AuthResponseDto(savedUser, accessToken, refreshToken);
  }
}

module.exports = RegisterUserUseCase;
