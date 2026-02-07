const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError } = require('../../shared/errors');
const UserMapper = require('../mappers/UserMapper');

/**
 * Update Profile Use Case
 *
 * Updates a user's profile information.
 */
class UpdateProfileUseCase extends IUseCase {
  constructor(userRepository, eventBus) {
    super();
    this.userRepository = userRepository;
    this.eventBus = eventBus;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - User ID
   * @param {Object} input.data - Profile data to update
   * @returns {Promise<UserResponseDto>}
   */
  async execute(input) {
    const { userId, data } = input;

    // Find user
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError('User not found', 'User');
    }

    // Update profile (enforces business rules)
    const event = user.updateProfile({
      displayName: data.displayName,
      bio: data.bio,
      avatar: data.avatar,
      location: data.location,
      socialLinks: data.socialLinks,
    });

    // Save
    const updatedUser = await this.userRepository.save(user);

    // Publish event if something changed
    if (event) {
      await this.eventBus.publish(event);
    }

    // Return DTO
    return UserMapper.toDto(updatedUser);
  }
}

module.exports = UpdateProfileUseCase;
