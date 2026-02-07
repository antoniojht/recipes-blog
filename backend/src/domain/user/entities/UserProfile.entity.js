const { ValidationError } = require('../../shared/errors');

/**
 * UserProfile Entity
 * Represents a user's public profile information.
 */
class UserProfile {
  constructor({ displayName, bio, avatar, location, socialLinks }) {
    this.validate({ displayName, bio, avatar, location, socialLinks });

    this.displayName = displayName || '';
    this.bio = bio || '';
    this.avatar = avatar || '';
    this.location = location || '';
    this.socialLinks = socialLinks || {
      website: '',
      twitter: '',
      instagram: '',
      youtube: '',
    };
  }

  validate({ bio, socialLinks }) {
    if (bio && bio.length > 500) {
      throw new ValidationError('Bio cannot exceed 500 characters', 'bio');
    }

    // Validate social links are valid URLs if provided
    if (socialLinks) {
      const urlPattern = /^https?:\/\/.+/;
      Object.entries(socialLinks).forEach(([platform, url]) => {
        if (url && !urlPattern.test(url)) {
          throw new ValidationError(
            `${platform} must be a valid URL`,
            `socialLinks.${platform}`
          );
        }
      });
    }
  }

  /**
   * Update profile fields
   */
  update({ displayName, bio, avatar, location, socialLinks }) {
    if (displayName !== undefined) {
      this.displayName = displayName;
    }

    if (bio !== undefined) {
      if (bio.length > 500) {
        throw new ValidationError('Bio cannot exceed 500 characters', 'bio');
      }
      this.bio = bio;
    }

    if (avatar !== undefined) {
      this.avatar = avatar;
    }

    if (location !== undefined) {
      this.location = location;
    }

    if (socialLinks !== undefined) {
      this.validate({ socialLinks });
      this.socialLinks = { ...this.socialLinks, ...socialLinks };
    }
  }

  /**
   * Convert to plain object
   */
  toPlainObject() {
    return {
      displayName: this.displayName,
      bio: this.bio,
      avatar: this.avatar,
      location: this.location,
      socialLinks: this.socialLinks,
    };
  }

  /**
   * Factory method from plain object
   */
  static fromPlainObject(obj) {
    if (!obj) {
      return new UserProfile({});
    }

    return new UserProfile({
      displayName: obj.displayName,
      bio: obj.bio,
      avatar: obj.avatar,
      location: obj.location,
      socialLinks: obj.socialLinks,
    });
  }
}

module.exports = UserProfile;
