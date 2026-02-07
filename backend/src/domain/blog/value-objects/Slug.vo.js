const { ValidationError } = require('../../shared/errors');

/**
 * Slug Value Object
 * Represents a URL-safe unique identifier for a blog post.
 *
 * Rules:
 * - Lowercase alphanumeric + hyphens only
 * - Must start and end with alphanumeric
 * - No consecutive hyphens
 * - Length: 3-100 characters
 */
class Slug {
  constructor(value) {
    this.validate(value);
    this.value = value;
  }

  validate(value) {
    if (!value || typeof value !== 'string') {
      throw new ValidationError('Slug must be a non-empty string', 'slug');
    }

    const trimmed = value.trim();

    if (trimmed.length < 3 || trimmed.length > 100) {
      throw new ValidationError('Slug must be between 3 and 100 characters', 'slug');
    }

    // Check format: lowercase alphanumeric + hyphens, no consecutive hyphens
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!slugRegex.test(trimmed)) {
      throw new ValidationError(
        'Slug must contain only lowercase letters, numbers, and hyphens (no consecutive hyphens)',
        'slug'
      );
    }
  }

  /**
   * Generate a slug from a title
   */
  static fromTitle(title, suffix = null) {
    if (!title || typeof title !== 'string') {
      throw new ValidationError('Title must be a non-empty string', 'title');
    }

    let slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove non-word chars except spaces and hyphens
      .replace(/\s+/g, '-')      // Replace spaces with hyphens
      .replace(/-+/g, '-')       // Replace multiple hyphens with single hyphen
      .replace(/^-+|-+$/g, '');  // Remove leading/trailing hyphens

    // Add suffix if provided (for uniqueness)
    if (suffix) {
      slug = `${slug}-${suffix}`;
    }

    // Truncate to max length
    if (slug.length > 100) {
      slug = slug.substring(0, 100).replace(/-[^-]*$/, ''); // Remove partial word at end
    }

    return new Slug(slug);
  }

  static fromString(value) {
    return new Slug(value);
  }

  toString() {
    return this.value;
  }

  equals(other) {
    return other instanceof Slug && this.value === other.value;
  }
}

module.exports = Slug;
