const mongoose = require('mongoose');
const { Schema } = mongoose;
const slugify = require('slugify');

const ingredientSchema = new Schema(
  {
    name: { type: String, required: true },
    amount: { type: String, required: true },
    unit: { type: String, default: '' },
  },
  { _id: false }
);

const instructionSchema = new Schema(
  {
    step: { type: Number, required: true },
    content: { type: String, required: true },
    image: String,
  },
  { _id: false }
);

const blogSchema = new Schema(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    excerpt: {
      type: String,
      default: '',
      maxlength: [500, 'Excerpt cannot exceed 500 characters'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
    },
    featuredImage: {
      type: String,
      default: '',
    },
    recipe: {
      prepTime: {
        type: Number,
        default: 0,
        min: [0, 'Prep time cannot be negative'],
      },
      cookTime: {
        type: Number,
        default: 0,
        min: [0, 'Cook time cannot be negative'],
      },
      servings: {
        type: Number,
        default: 1,
        min: [1, 'Servings must be at least 1'],
      },
      difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium',
      },
      ingredients: [ingredientSchema],
      instructions: [instructionSchema],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      index: true,
    },
    tags: [
      {
        type: String,
        lowercase: true,
        trim: true,
      },
    ],
    status: {
      type: String,
      enum: ['draft', 'pending', 'published', 'rejected'],
      default: 'draft',
      index: true,
    },
    rejectionReason: String,
    stats: {
      views: {
        type: Number,
        default: 0,
      },
      likes: {
        type: Number,
        default: 0,
      },
      comments: {
        type: Number,
        default: 0,
      },
      favorites: {
        type: Number,
        default: 0,
      },
    },
    publishedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Text index for search
blogSchema.index({ title: 'text', content: 'text', tags: 'text' });

// Compound index for listing
blogSchema.index({ status: 1, publishedAt: -1 });

// Generate unique slug before saving
blogSchema.pre('save', async function (next) {
  if (this.isModified('title')) {
    const baseSlug = slugify(this.title, { lower: true, strict: true });
    let slug = baseSlug;
    let counter = 1;

    // Check for existing slugs and make unique
    while (await mongoose.models.Blog.findOne({ slug, _id: { $ne: this._id } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    this.slug = slug;
  }
  next();
});

// Set publishedAt when status changes to published
blogSchema.pre('save', function (next) {
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// Auto-generate excerpt from content if not provided
blogSchema.pre('save', function (next) {
  if (!this.excerpt && this.content) {
    // Strip HTML tags and get first 200 characters
    const plainText = this.content.replace(/<[^>]*>/g, '');
    this.excerpt = plainText.substring(0, 200) + (plainText.length > 200 ? '...' : '');
  }
  next();
});

exports.Blog = mongoose.model('Blog', blogSchema);
