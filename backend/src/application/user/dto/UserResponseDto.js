/**
 * User Response DTO
 * Data Transfer Object for user responses to clients.
 * Excludes sensitive data (password, refreshToken, etc.)
 */
class UserResponseDto {
  constructor(user) {
    this.id = user.id;
    this.email = user.email.toString();
    this.username = user.username.toString();
    this.role = user.role.toString();
    this.profile = user.profile.toPlainObject();
    this.stats = user.stats;
    this.status = user.status.toString();
    this.emailVerified = user.emailVerified;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;
  }
}

module.exports = UserResponseDto;
