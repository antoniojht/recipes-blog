const { ValidationError } = require('../../shared/errors');
const { Email, Username, Password, UserRole, UserStatus } = require('../value-objects');
const { AccountSuspendedError } = require('../errors');
const UserProfile = require('../entities/UserProfile.entity');
const { UserRegistered, UserProfileUpdated } = require('../events');

/**
 * User Aggregate Root
 *
 * Business Rules:
 * - Email and username must be unique (enforced at repository level)
 * - Password must be hashed (never stored in plaintext)
 * - Suspended/banned users cannot perform actions
 * - Users cannot follow themselves
 * - DisplayName defaults to username if not provided
 */
class User {
  constructor({
    id,
    email,
    username,
    password,
    role,
    profile,
    stats,
    status,
    refreshToken,
    emailVerified,
    createdAt,
    updatedAt,
  }) {
    this.id = id;
    this.email = email; // Email value object
    this.username = username; // Username value object
    this.password = password; // Password value object
    this.role = role; // UserRole value object
    this.profile = profile; // UserProfile entity
    this.stats = stats || {
      blogsCount: 0,
      followersCount: 0,
      followingCount: 0,
    };
    this.status = status; // UserStatus value object
    this.refreshToken = refreshToken || null;
    this.emailVerified = emailVerified || false;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
  }

  /**
   * Factory method to register a new user
   */
  static async create({ id, email, username, password }) {
    // Validate and create value objects
    const emailVO = Email.fromString(email);
    const usernameVO = Username.fromString(username);
    const passwordVO = await Password.fromPlaintext(password);
    const roleVO = UserRole.user();
    const statusVO = UserStatus.active();

    // Create profile with username as displayName
    const profile = new UserProfile({
      displayName: usernameVO.toString(),
      bio: '',
      avatar: '',
      location: '',
      socialLinks: {},
    });

    const user = new User({
      id,
      email: emailVO,
      username: usernameVO,
      password: passwordVO,
      role: roleVO,
      profile,
      stats: {
        blogsCount: 0,
        followersCount: 0,
        followingCount: 0,
      },
      status: statusVO,
      refreshToken: null,
      emailVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Return user and event
    return {
      user,
      event: new UserRegistered(
        user.id,
        user.username.toString(),
        user.email.toString()
      ),
    };
  }

  /**
   * Reconstitute user from persistence
   */
  static reconstitute(data) {
    return new User({
      id: data.id,
      email: data.email instanceof Email ? data.email : Email.fromString(data.email),
      username: data.username instanceof Username ? data.username : Username.fromString(data.username),
      password: data.password instanceof Password ? data.password : Password.fromHash(data.password),
      role: data.role instanceof UserRole ? data.role : UserRole.fromString(data.role),
      profile: data.profile instanceof UserProfile ? data.profile : UserProfile.fromPlainObject(data.profile),
      stats: data.stats,
      status: data.status instanceof UserStatus ? data.status : UserStatus.fromString(data.status),
      refreshToken: data.refreshToken,
      emailVerified: data.emailVerified,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }

  /**
   * Verify password
   */
  async verifyPassword(plaintext) {
    // Check if account is active
    if (!this.status.canLogin()) {
      throw new AccountSuspendedError(this.status.toString());
    }

    return await this.password.compare(plaintext);
  }

  /**
   * Change password
   */
  async changePassword(oldPassword, newPassword) {
    // Verify old password
    const isValid = await this.password.compare(oldPassword);
    if (!isValid) {
      throw new ValidationError('Current password is incorrect', 'oldPassword');
    }

    // Set new password
    this.password = await Password.fromPlaintext(newPassword);
    this.updatedAt = new Date();
  }

  /**
   * Update profile
   */
  updateProfile({ displayName, bio, avatar, location, socialLinks }) {
    this.ensureCanPerformActions();

    const updatedFields = [];

    if (displayName !== undefined && displayName !== this.profile.displayName) {
      updatedFields.push('displayName');
    }
    if (bio !== undefined && bio !== this.profile.bio) {
      updatedFields.push('bio');
    }
    if (avatar !== undefined && avatar !== this.profile.avatar) {
      updatedFields.push('avatar');
    }
    if (location !== undefined && location !== this.profile.location) {
      updatedFields.push('location');
    }
    if (socialLinks !== undefined) {
      updatedFields.push('socialLinks');
    }

    this.profile.update({ displayName, bio, avatar, location, socialLinks });
    this.updatedAt = new Date();

    // Return event if something changed
    if (updatedFields.length > 0) {
      return new UserProfileUpdated(this.id, updatedFields);
    }

    return null;
  }

  /**
   * Set refresh token
   */
  setRefreshToken(token) {
    this.refreshToken = token;
    this.updatedAt = new Date();
  }

  /**
   * Clear refresh token (logout)
   */
  clearRefreshToken() {
    this.refreshToken = null;
    this.updatedAt = new Date();
  }

  /**
   * Verify email
   */
  verifyEmail() {
    this.emailVerified = true;
    this.updatedAt = new Date();
  }

  /**
   * Ban user (admin action)
   */
  ban() {
    this.status = UserStatus.banned();
    this.updatedAt = new Date();
  }

  /**
   * Suspend user (admin action)
   */
  suspend() {
    this.status = UserStatus.suspended();
    this.updatedAt = new Date();
  }

  /**
   * Activate user (admin action)
   */
  activate() {
    this.status = UserStatus.active();
    this.updatedAt = new Date();
  }

  /**
   * Promote to admin
   */
  promoteToAdmin() {
    this.role = UserRole.admin();
    this.updatedAt = new Date();
  }

  /**
   * Demote to user
   */
  demoteToUser() {
    this.role = UserRole.user();
    this.updatedAt = new Date();
  }

  /**
   * Increment blogs count
   */
  incrementBlogsCount() {
    this.stats.blogsCount += 1;
  }

  /**
   * Decrement blogs count
   */
  decrementBlogsCount() {
    if (this.stats.blogsCount > 0) {
      this.stats.blogsCount -= 1;
    }
  }

  /**
   * Increment followers count
   */
  incrementFollowersCount() {
    this.stats.followersCount += 1;
  }

  /**
   * Decrement followers count
   */
  decrementFollowersCount() {
    if (this.stats.followersCount > 0) {
      this.stats.followersCount -= 1;
    }
  }

  /**
   * Increment following count
   */
  incrementFollowingCount() {
    this.stats.followingCount += 1;
  }

  /**
   * Decrement following count
   */
  decrementFollowingCount() {
    if (this.stats.followingCount > 0) {
      this.stats.followingCount -= 1;
    }
  }

  /**
   * Check if user can perform actions
   */
  ensureCanPerformActions() {
    if (!this.status.canPerformActions()) {
      throw new AccountSuspendedError(this.status.toString());
    }
  }

  /**
   * Check if user is admin
   */
  isAdmin() {
    return this.role.isAdmin();
  }

  /**
   * Check if user is active
   */
  isActive() {
    return this.status.isActive();
  }

  /**
   * Convert to plain object for persistence
   */
  toPlainObject() {
    return {
      id: this.id,
      email: this.email.toString(),
      username: this.username.toString(),
      password: this.password.toString(),
      role: this.role.toString(),
      profile: this.profile.toPlainObject(),
      stats: this.stats,
      status: this.status.toString(),
      refreshToken: this.refreshToken,
      emailVerified: this.emailVerified,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Convert to safe object (no sensitive data)
   */
  toSafeObject() {
    return {
      id: this.id,
      email: this.email.toString(),
      username: this.username.toString(),
      role: this.role.toString(),
      profile: this.profile.toPlainObject(),
      stats: this.stats,
      status: this.status.toString(),
      emailVerified: this.emailVerified,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

module.exports = User;
