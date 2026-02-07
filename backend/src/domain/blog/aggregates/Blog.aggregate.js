const { ValidationError } = require('../../shared/errors');
const { BlogStatus, Slug } = require('../value-objects');
const {
  UnauthorizedBlogAccessError,
  InvalidBlogStatusError,
} = require('../errors');
const {
  BlogPublished,
  BlogApproved,
  BlogRejected,
} = require('../events');
const Recipe = require('../entities/Recipe.entity');

/**
 * Blog Aggregate Root
 *
 * Business Rules:
 * - Only author can edit draft blogs
 * - Only admin can approve/reject pending blogs
 * - Status transitions must follow state machine rules
 * - Published blogs require slug, title, and content
 * - Slug must be unique (enforced at repository level)
 */
class Blog {
  constructor({
    id,
    authorId,
    title,
    slug,
    excerpt,
    content,
    featuredImage,
    recipe,
    category,
    tags,
    status,
    rejectionReason,
    stats,
    publishedAt,
    createdAt,
    updatedAt,
  }) {
    this.id = id;
    this.authorId = authorId;
    this.title = title;
    this.slug = slug; // Slug value object
    this.excerpt = excerpt || '';
    this.content = content;
    this.featuredImage = featuredImage || '';
    this.recipe = recipe; // Recipe entity or null
    this.category = category;
    this.tags = tags || [];
    this.status = status; // BlogStatus value object
    this.rejectionReason = rejectionReason || null;
    this.stats = stats || {
      views: 0,
      likes: 0,
      comments: 0,
      favorites: 0,
    };
    this.publishedAt = publishedAt || null;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
  }

  /**
   * Factory method to create a new blog (draft status)
   */
  static create({
    id,
    authorId,
    title,
    content,
    excerpt,
    featuredImage,
    category,
    tags,
    recipe,
  }) {
    // Validate required fields
    if (!authorId) {
      throw new ValidationError('Author ID is required', 'authorId');
    }

    if (!title || title.trim().length < 10) {
      throw new ValidationError('Title must be at least 10 characters', 'title');
    }

    if (title.length > 200) {
      throw new ValidationError('Title cannot exceed 200 characters', 'title');
    }

    if (!content || content.trim().length < 100) {
      throw new ValidationError('Content must be at least 100 characters', 'content');
    }

    if (excerpt && excerpt.length > 500) {
      throw new ValidationError('Excerpt cannot exceed 500 characters', 'excerpt');
    }

    // Generate slug from title
    const slug = Slug.fromTitle(title);

    // Auto-generate excerpt if not provided
    let finalExcerpt = excerpt;
    if (!finalExcerpt && content) {
      const plainText = content.replace(/<[^>]*>/g, '');
      finalExcerpt = plainText.substring(0, 200) + (plainText.length > 200 ? '...' : '');
    }

    return new Blog({
      id,
      authorId,
      title: title.trim(),
      slug,
      excerpt: finalExcerpt,
      content,
      featuredImage,
      category,
      tags: tags || [],
      recipe: recipe || null,
      status: BlogStatus.draft(),
      rejectionReason: null,
      stats: {
        views: 0,
        likes: 0,
        comments: 0,
        favorites: 0,
      },
      publishedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Reconstitute blog from persistence (repository)
   */
  static reconstitute(data) {
    return new Blog({
      id: data.id,
      authorId: data.authorId,
      title: data.title,
      slug: data.slug instanceof Slug ? data.slug : Slug.fromString(data.slug),
      excerpt: data.excerpt,
      content: data.content,
      featuredImage: data.featuredImage,
      recipe: data.recipe,
      category: data.category,
      tags: data.tags,
      status: data.status instanceof BlogStatus ? data.status : BlogStatus.fromString(data.status),
      rejectionReason: data.rejectionReason,
      stats: data.stats,
      publishedAt: data.publishedAt,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }

  /**
   * Update blog content (only for draft/rejected blogs)
   */
  updateContent({ title, content, excerpt, featuredImage, category, tags, recipe }) {
    // Can only edit draft or rejected blogs
    if (!this.status.isDraft() && !this.status.isRejected()) {
      throw new InvalidBlogStatusError(
        this.status,
        'Blog must be in draft or rejected status to be edited'
      );
    }

    // Validate new data
    if (title !== undefined) {
      if (title.trim().length < 10) {
        throw new ValidationError('Title must be at least 10 characters', 'title');
      }
      if (title.length > 200) {
        throw new ValidationError('Title cannot exceed 200 characters', 'title');
      }
      this.title = title.trim();
      // Regenerate slug if title changes
      this.slug = Slug.fromTitle(title);
    }

    if (content !== undefined) {
      if (content.trim().length < 100) {
        throw new ValidationError('Content must be at least 100 characters', 'content');
      }
      this.content = content;
    }

    if (excerpt !== undefined) {
      if (excerpt.length > 500) {
        throw new ValidationError('Excerpt cannot exceed 500 characters', 'excerpt');
      }
      this.excerpt = excerpt;
    } else if (title || content) {
      // Regenerate excerpt if content changes
      const plainText = this.content.replace(/<[^>]*>/g, '');
      this.excerpt = plainText.substring(0, 200) + (plainText.length > 200 ? '...' : '');
    }

    if (featuredImage !== undefined) {
      this.featuredImage = featuredImage;
    }

    if (category !== undefined) {
      this.category = category;
    }

    if (tags !== undefined) {
      this.tags = tags;
    }

    if (recipe !== undefined) {
      this.recipe = recipe;
    }

    this.updatedAt = new Date();
  }

  /**
   * Submit blog for review (draft → pending)
   * User action to request admin approval
   */
  submitForReview() {
    const newStatus = BlogStatus.pending();

    if (!this.status.canTransitionTo(newStatus)) {
      throw new InvalidBlogStatusError(this.status, newStatus);
    }

    this.status = newStatus;
    this.updatedAt = new Date();
  }

  /**
   * Approve blog (pending → published)
   * Admin action
   */
  approve(adminId) {
    if (!adminId) {
      throw new ValidationError('Admin ID is required', 'adminId');
    }

    const newStatus = BlogStatus.published();

    if (!this.status.canTransitionTo(newStatus)) {
      throw new InvalidBlogStatusError(this.status, newStatus);
    }

    this.status = newStatus;
    this.publishedAt = new Date();
    this.rejectionReason = null;
    this.updatedAt = new Date();

    // Return event to be published by use case
    return new BlogApproved(this.id, this.authorId, adminId);
  }

  /**
   * Reject blog (pending → rejected)
   * Admin action
   */
  reject(adminId, reason) {
    if (!adminId) {
      throw new ValidationError('Admin ID is required', 'adminId');
    }

    const newStatus = BlogStatus.rejected();

    if (!this.status.canTransitionTo(newStatus)) {
      throw new InvalidBlogStatusError(this.status, newStatus);
    }

    this.status = newStatus;
    this.rejectionReason = reason || 'No reason provided';
    this.updatedAt = new Date();

    // Return event to be published by use case
    return new BlogRejected(this.id, this.authorId, adminId, reason);
  }

  /**
   * Unpublish blog (published → draft)
   * Admin action to take down a published blog
   */
  unpublish() {
    const newStatus = BlogStatus.draft();

    if (!this.status.canTransitionTo(newStatus)) {
      throw new InvalidBlogStatusError(this.status, newStatus);
    }

    this.status = newStatus;
    this.updatedAt = new Date();
  }

  /**
   * Check if user can edit this blog
   */
  canBeEditedBy(userId, userRole) {
    // Admin can edit anything
    if (userRole === 'admin') {
      return true;
    }

    // Author can only edit their own draft or rejected blogs
    if (this.authorId === userId) {
      return this.status.isDraft() || this.status.isRejected();
    }

    return false;
  }

  /**
   * Check if user can delete this blog
   */
  canBeDeletedBy(userId, userRole) {
    // Admin can delete anything
    if (userRole === 'admin') {
      return true;
    }

    // Author can delete their own draft blogs
    if (this.authorId === userId && this.status.isDraft()) {
      return true;
    }

    return false;
  }

  /**
   * Check if user can approve/reject this blog
   */
  canBeManagedBy(userRole) {
    return userRole === 'admin';
  }

  /**
   * Increment view count
   */
  incrementViews() {
    this.stats.views += 1;
  }

  /**
   * Increment like count
   */
  incrementLikes() {
    this.stats.likes += 1;
  }

  /**
   * Decrement like count
   */
  decrementLikes() {
    if (this.stats.likes > 0) {
      this.stats.likes -= 1;
    }
  }

  /**
   * Increment comment count
   */
  incrementComments() {
    this.stats.comments += 1;
  }

  /**
   * Decrement comment count
   */
  decrementComments() {
    if (this.stats.comments > 0) {
      this.stats.comments -= 1;
    }
  }

  /**
   * Increment favorite count
   */
  incrementFavorites() {
    this.stats.favorites += 1;
  }

  /**
   * Decrement favorite count
   */
  decrementFavorites() {
    if (this.stats.favorites > 0) {
      this.stats.favorites -= 1;
    }
  }

  /**
   * Check if blog is published
   */
  isPublished() {
    return this.status.isPublished();
  }

  /**
   * Check if blog is visible to public
   */
  isVisibleToPublic() {
    return this.status.isPublished();
  }

  /**
   * Convert to plain object for persistence
   */
  toPlainObject() {
    return {
      id: this.id,
      authorId: this.authorId,
      title: this.title,
      slug: this.slug.toString(),
      excerpt: this.excerpt,
      content: this.content,
      featuredImage: this.featuredImage,
      recipe: this.recipe ? this.recipe.toPlainObject() : null,
      category: this.category,
      tags: this.tags,
      status: this.status.toString(),
      rejectionReason: this.rejectionReason,
      stats: this.stats,
      publishedAt: this.publishedAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

module.exports = Blog;
