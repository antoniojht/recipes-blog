/**
 * Auth Response DTO
 * Data Transfer Object for authentication responses.
 * Includes user data and tokens.
 */
class AuthResponseDto {
  constructor(user, accessToken, refreshToken = null) {
    this.user = {
      id: user.id,
      email: user.email.toString(),
      username: user.username.toString(),
      role: user.role.toString(),
      profile: user.profile.toPlainObject(),
      stats: user.stats,
      emailVerified: user.emailVerified,
    };
    this.accessToken = accessToken;
    if (refreshToken) {
      this.refreshToken = refreshToken;
    }
  }
}

module.exports = AuthResponseDto;
