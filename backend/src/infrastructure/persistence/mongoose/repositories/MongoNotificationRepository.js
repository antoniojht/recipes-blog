const INotificationRepository = require('../../../../domain/notification/repositories/INotificationRepository');
const Notification = require('../../../../domain/notification/aggregates/Notification.aggregate');
const NotificationType = require('../../../../domain/notification/value-objects/NotificationType.vo');

/**
 * MongoDB implementation of INotificationRepository
 */
class MongoNotificationRepository extends INotificationRepository {
  constructor() {
    super();
    // Lazy load to avoid circular dependencies
    this.NotificationModel = null;
  }

  /**
   * Get Notification model (lazy loading)
   */
  getModel() {
    if (!this.NotificationModel) {
      this.NotificationModel = require('../../../../models/Notification').Notification;
    }
    return this.NotificationModel;
  }

  /**
   * Save notification
   */
  async save(notification, session = null) {
    const Model = this.getModel();
    const plainObject = notification.toPlainObject();

    const options = session ? { session } : {};

    // Check if exists (update) or create new
    const existing = await Model.findById(plainObject.id).session(session);

    if (existing) {
      // Update
      Object.assign(existing, this.toMongoose(plainObject));
      await existing.save(options);
      return this.toDomain(existing);
    } else {
      // Create
      const doc = new Model(this.toMongoose(plainObject));
      await doc.save(options);
      return this.toDomain(doc);
    }
  }

  /**
   * Find notification by ID
   */
  async findById(id) {
    const Model = this.getModel();
    const doc = await Model.findById(id)
      .populate('recipient', 'username profile.avatar')
      .populate('sender', 'username profile.avatar')
      .populate('relatedBlog', 'title slug')
      .lean();

    return doc ? this.toDomain(doc) : null;
  }

  /**
   * Find notifications by recipient with pagination
   */
  async findByRecipient(recipientId, options = {}) {
    const Model = this.getModel();
    const {
      page = 1,
      limit = 20,
      unreadOnly = false,
    } = options;

    const query = { recipient: recipientId };
    if (unreadOnly) {
      query.isRead = false;
    }

    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      Model.find(query)
        .populate('sender', 'username profile.avatar')
        .populate('relatedBlog', 'title slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Model.countDocuments(query),
    ]);

    return {
      notifications: notifications.map((doc) => this.toDomain(doc)),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Count unread notifications
   */
  async countUnread(recipientId) {
    const Model = this.getModel();
    return await Model.countDocuments({
      recipient: recipientId,
      isRead: false,
    });
  }

  /**
   * Mark notification as read
   */
  async markAsRead(id) {
    const Model = this.getModel();
    await Model.findByIdAndUpdate(id, { isRead: true });
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(recipientId) {
    const Model = this.getModel();
    const result = await Model.updateMany(
      { recipient: recipientId, isRead: false },
      { isRead: true }
    );
    return result.modifiedCount || 0;
  }

  /**
   * Delete notification
   */
  async delete(id) {
    const Model = this.getModel();
    await Model.findByIdAndDelete(id);
  }

  /**
   * Delete all notifications for a user
   */
  async deleteAllForUser(recipientId) {
    const Model = this.getModel();
    const result = await Model.deleteMany({ recipient: recipientId });
    return result.deletedCount || 0;
  }

  /**
   * Create a simple notification (for use cases that don't need domain aggregate)
   */
  async create(notificationData) {
    const Model = this.getModel();
    return await Model.create(notificationData);
  }

  /**
   * Create many notifications at once (bulk insert)
   */
  async createMany(notifications) {
    const Model = this.getModel();
    return await Model.insertMany(notifications);
  }

  /**
   * Map Mongoose document to Domain Aggregate
   */
  toDomain(doc) {
    return Notification.reconstitute({
      id: doc._id.toString(),
      recipientId: doc.recipient?._id?.toString() || doc.recipient?.toString(),
      senderId: doc.sender?._id?.toString() || doc.sender?.toString() || null,
      type: NotificationType.fromString(doc.type),
      message: doc.message,
      relatedBlogId: doc.relatedBlog?._id?.toString() || doc.relatedBlog?.toString() || null,
      relatedCommentId: doc.relatedComment?._id?.toString() || doc.relatedComment?.toString() || null,
      isRead: doc.isRead || false,
      createdAt: doc.createdAt,
    });
  }

  /**
   * Map Domain Aggregate to Mongoose document data
   */
  toMongoose(plainObject) {
    return {
      _id: plainObject.id,
      recipient: plainObject.recipientId,
      sender: plainObject.senderId,
      type: plainObject.type,
      message: plainObject.message,
      relatedBlog: plainObject.relatedBlogId,
      relatedComment: plainObject.relatedCommentId,
      isRead: plainObject.isRead,
      createdAt: plainObject.createdAt,
    };
  }
}

module.exports = MongoNotificationRepository;
