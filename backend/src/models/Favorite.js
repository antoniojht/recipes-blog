const mongoose = require('mongoose');
const { Schema } = mongoose;

const favoriteSchema = new Schema(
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
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure unique favorite relationship
favoriteSchema.index({ user: 1, blog: 1 }, { unique: true });

exports.Favorite = mongoose.model('Favorite', favoriteSchema);
