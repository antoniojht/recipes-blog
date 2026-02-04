const mongoose = require('mongoose');
const { Schema } = mongoose;

const likeSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    blog: {
      type: Schema.Types.ObjectId,
      ref: 'Blog',
      index: true,
    },
    comment: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure user can only like once per blog/comment
likeSchema.index({ user: 1, blog: 1 }, { unique: true, sparse: true });
likeSchema.index({ user: 1, comment: 1 }, { unique: true, sparse: true });

exports.Like = mongoose.model('Like', likeSchema);
