const NotificationType = require('../value-objects/NotificationType.vo');

/**
 * Notification Event Handlers
 *
 * Listens to domain events and creates notifications.
 * Registered in the EventBus during application startup.
 */
class NotificationEventHandlers {
  constructor(notificationRepository) {
    this.notificationRepository = notificationRepository;

    // Bind methods to preserve 'this' context
    this.onBlogLiked = this.onBlogLiked.bind(this);
    this.onBlogFavorited = this.onBlogFavorited.bind(this);
    this.onUserFollowed = this.onUserFollowed.bind(this);
    this.onBlogPublished = this.onBlogPublished.bind(this);
    this.onBlogApproved = this.onBlogApproved.bind(this);
    this.onBlogRejected = this.onBlogRejected.bind(this);
  }

  /**
   * Handle BlogLiked event
   * Notify the blog author that someone liked their blog
   */
  async onBlogLiked(event) {
    const { blogId, userId, authorId } = event.getPayload();

    // Don't notify self
    if (userId === authorId) {
      return;
    }

    const Notification = require('../aggregates/Notification.aggregate');

    const notification = Notification.create({
      recipientId: authorId,
      senderId: userId,
      type: NotificationType.BLOG_LIKE,
      relatedBlogId: blogId,
    });

    await this.notificationRepository.save(notification);
  }

  /**
   * Handle BlogFavorited event
   * Notify the blog author that someone favorited their blog
   */
  async onBlogFavorited(event) {
    const { blogId, userId, authorId } = event.getPayload();

    // Don't notify self
    if (userId === authorId) {
      return;
    }

    const Notification = require('../aggregates/Notification.aggregate');

    const notification = Notification.create({
      recipientId: authorId,
      senderId: userId,
      type: NotificationType.BLOG_FAVORITED,
      relatedBlogId: blogId,
    });

    await this.notificationRepository.save(notification);
  }

  /**
   * Handle UserFollowed event
   * Notify the followed user that someone followed them
   */
  async onUserFollowed(event) {
    const { followerId, followedId } = event.getPayload();

    const Notification = require('../aggregates/Notification.aggregate');

    const notification = Notification.create({
      recipientId: followedId,
      senderId: followerId,
      type: NotificationType.NEW_FOLLOWER,
    });

    await this.notificationRepository.save(notification);
  }

  /**
   * Handle BlogPublished event
   * Notify all followers of the author that they published a new blog
   * NOTE: This will be enhanced in future to query followers and create multiple notifications
   */
  async onBlogPublished(event) {
    const { blogId, authorId } = event.getPayload();

    // TODO: Query all followers of authorId and create notifications for each
    // For now, we'll skip this to avoid circular dependency with Follow model
    // This will be implemented in a future phase with proper follower querying

    console.log(`Blog published event received for blog ${blogId} by author ${authorId}`);
    console.log('Follower notifications will be implemented in a future phase');
  }

  /**
   * Handle BlogApproved event (from admin context)
   * Notify the blog author that their blog was approved
   */
  async onBlogApproved(event) {
    const { blogId, authorId } = event.getPayload();

    const Notification = require('../aggregates/Notification.aggregate');

    const notification = Notification.create({
      recipientId: authorId,
      senderId: null, // System notification
      type: NotificationType.BLOG_APPROVED,
      message: 'Your blog has been approved and is now published',
      relatedBlogId: blogId,
    });

    await this.notificationRepository.save(notification);
  }

  /**
   * Handle BlogRejected event (from admin context)
   * Notify the blog author that their blog was rejected
   */
  async onBlogRejected(event) {
    const { blogId, authorId, reason } = event.getPayload();

    const Notification = require('../aggregates/Notification.aggregate');

    const message = reason
      ? `Your blog has been rejected. Reason: ${reason}`
      : 'Your blog has been rejected';

    const notification = Notification.create({
      recipientId: authorId,
      senderId: null, // System notification
      type: NotificationType.BLOG_REJECTED,
      message,
      relatedBlogId: blogId,
    });

    await this.notificationRepository.save(notification);
  }
}

module.exports = NotificationEventHandlers;
