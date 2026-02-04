const mongoose = require('mongoose');
const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    type: {
      type: String,
      enum: [
        'new_follower',
        'blog_like',
        'blog_comment',
        'comment_reply',
        'blog_approved',
        'blog_rejected',
        'new_blog_from_following',
      ],
      required: true,
    },
    relatedBlog: {
      type: Schema.Types.ObjectId,
      ref: 'Blog',
    },
    relatedComment: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
    },
    message: {
      type: String,
      required: true,
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for listing unread notifications
notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });

exports.Notification = mongoose.model('Notification', notificationSchema);
