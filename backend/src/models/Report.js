const mongoose = require('mongoose');
const { Schema } = mongoose;

const reportSchema = new Schema(
  {
    reporter: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ['blog', 'comment', 'user'],
      required: true,
    },
    targetBlog: {
      type: Schema.Types.ObjectId,
      ref: 'Blog',
    },
    targetComment: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
    },
    targetUser: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reason: {
      type: String,
      enum: ['spam', 'inappropriate', 'harassment', 'copyright', 'other'],
      required: true,
    },
    description: {
      type: String,
      default: '',
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'resolved', 'dismissed'],
      default: 'pending',
      index: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewNotes: String,
  },
  {
    timestamps: true,
  }
);

// Index for admin listing
reportSchema.index({ status: 1, createdAt: -1 });

exports.Report = mongoose.model('Report', reportSchema);
