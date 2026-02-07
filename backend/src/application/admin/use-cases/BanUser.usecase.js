const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError, AuthorizationError, BusinessRuleViolation } = require('../../shared/errors');

/**
 * Ban User Use Case
 *
 * Allows an admin to ban a user.
 * Changes user status to 'banned'.
 */
class BanUserUseCase extends IUseCase {
  constructor(userRepository, eventBus, transactionManager) {
    super();
    this.userRepository = userRepository;
    this.eventBus = eventBus;
    this.transactionManager = transactionManager;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.userId - User ID to ban
   * @param {string} input.adminId - Admin user ID performing the action
   * @param {string} input.adminRole - Role of the user (must be 'admin')
   * @param {string} input.reason - Reason for ban (optional)
   * @returns {Promise<Object>}
   */
  async execute(input) {
    const { userId, adminId, adminRole, reason = null } = input;

    // Authorization check
    if (adminRole !== 'admin') {
      throw new AuthorizationError('Only admins can ban users');
    }

    // Cannot ban yourself
    if (userId === adminId) {
      throw new BusinessRuleViolation('Cannot ban yourself');
    }

    // Find user
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError(`User not found: ${userId}`, 'User');
    }

    // Cannot ban another admin
    if (user.role.isAdmin()) {
      throw new BusinessRuleViolation('Cannot ban another admin');
    }

    // Ban user (domain method)
    user.ban();

    // Save
    const savedUser = await this.userRepository.save(user);

    // TODO: Publish UserBanned event in future

    return {
      message: 'User banned successfully',
      user: {
        id: savedUser.id,
        username: savedUser.username.toString(),
        status: savedUser.status.toString(),
      },
    };
  }
}

module.exports = BanUserUseCase;
