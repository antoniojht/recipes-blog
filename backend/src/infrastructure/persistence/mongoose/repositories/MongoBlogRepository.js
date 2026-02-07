const IBlogRepository = require('../../../../domain/blog/repositories/IBlogRepository');
const Blog = require('../../../../domain/blog/aggregates/Blog.aggregate');
const Recipe = require('../../../../domain/blog/entities/Recipe.entity');
const { BlogStatus, Slug, Difficulty, Ingredient } = require('../../../../domain/blog/value-objects');
const { Blog: BlogModel } = require('../../../../models/Blog');

/**
 * MongoDB implementation of Blog Repository
 *
 * Adapts Mongoose persistence to domain aggregates.
 * Maps between Mongoose documents and Blog domain objects.
 */
class MongoBlogRepository extends IBlogRepository {
  constructor() {
    super();
    this.model = BlogModel;
  }

  /**
   * Find a blog by ID
   */
  async findById(id) {
    const doc = await this.model
      .findById(id)
      .populate('author', 'username avatar role')
      .populate('category', 'name slug')
      .exec();

    return doc ? this.toDomain(doc) : null;
  }

  /**
   * Find a blog by slug
   */
  async findBySlug(slug) {
    const slugString = slug instanceof Slug ? slug.toString() : slug;

    const doc = await this.model
      .findOne({ slug: slugString })
      .populate('author', 'username avatar role')
      .populate('category', 'name slug')
      .exec();

    return doc ? this.toDomain(doc) : null;
  }

  /**
   * Check if slug exists
   */
  async existsBySlug(slug, excludeId = null) {
    const slugString = slug instanceof Slug ? slug.toString() : slug;

    const query = { slug: slugString };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    const count = await this.model.countDocuments(query);
    return count > 0;
  }

  /**
   * Save blog (create or update)
   */
  async save(blog, session = null) {
    const plainObject = blog.toPlainObject();

    // Check slug uniqueness
    const slugExists = await this.existsBySlug(plainObject.slug, blog.id);
    if (slugExists) {
      // Generate unique slug by appending counter
      const baseSlug = plainObject.slug;
      let counter = 1;
      let uniqueSlug = `${baseSlug}-${counter}`;

      while (await this.existsBySlug(uniqueSlug, blog.id)) {
        counter++;
        uniqueSlug = `${baseSlug}-${counter}`;
      }

      plainObject.slug = uniqueSlug;
      blog.slug = Slug.fromString(uniqueSlug);
    }

    const docData = this.toMongoose(plainObject);

    let doc;
    if (blog.id) {
      // Update existing
      doc = await this.model.findByIdAndUpdate(blog.id, docData, {
        new: true,
        runValidators: true,
        session,
      });
    } else {
      // Create new
      const newDoc = new this.model(docData);
      doc = await newDoc.save({ session });
    }

    // Populate and return domain object
    await doc.populate('author', 'username avatar role');
    await doc.populate('category', 'name slug');

    return this.toDomain(doc);
  }

  /**
   * Delete blog by ID
   */
  async delete(id, session = null) {
    const result = await this.model.findByIdAndDelete(id, { session });
    return !!result;
  }

  /**
   * Find multiple blogs with filters
   */
  async findMany(filters = {}, options = {}) {
    const {
      status,
      authorId,
      category,
      search,
      tags,
    } = filters;

    const {
      page = 1,
      limit = 10,
      sort = 'createdAt',
      order = 'desc',
    } = options;

    // Build query
    const query = {};

    if (status) {
      query.status = status;
    }

    if (authorId) {
      query.author = authorId;
    }

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    if (tags && tags.length > 0) {
      query.tags = { $in: tags };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    const sortOrder = order === 'asc' ? 1 : -1;
    const sortObj = { [sort]: sortOrder };

    // Execute query
    const [docs, total] = await Promise.all([
      this.model
        .find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(Math.min(limit, 100)) // Cap at 100 for security
        .populate('author', 'username avatar')
        .populate('category', 'name slug')
        .exec(),
      this.model.countDocuments(query),
    ]);

    const blogs = docs.map((doc) => this.toDomain(doc));
    const totalPages = Math.ceil(total / limit);

    return {
      blogs,
      total,
      page,
      totalPages,
    };
  }

  /**
   * Increment views atomically
   */
  async incrementViews(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.views': 1 } });
  }

  /**
   * Increment likes atomically
   */
  async incrementLikes(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.likes': 1 } });
  }

  /**
   * Decrement likes atomically
   */
  async decrementLikes(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.likes': -1 } });
  }

  /**
   * Increment comments atomically
   */
  async incrementComments(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.comments': 1 } });
  }

  /**
   * Decrement comments atomically
   */
  async decrementComments(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.comments': -1 } });
  }

  /**
   * Increment favorites atomically
   */
  async incrementFavorites(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.favorites': 1 } });
  }

  /**
   * Decrement favorites atomically
   */
  async decrementFavorites(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.favorites': -1 } });
  }

  /**
   * Count blogs matching filters
   */
  async count(filters = {}) {
    const query = {};

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.authorId) {
      query.author = filters.authorId;
    }

    if (filters.category) {
      query.category = filters.category;
    }

    return await this.model.countDocuments(query);
  }

  /**
   * Map Mongoose document to Domain Aggregate
   */
  toDomain(doc) {
    return Blog.reconstitute({
      id: doc._id.toString(),
      authorId: doc.author._id ? doc.author._id.toString() : doc.author,
      title: doc.title,
      slug: Slug.fromString(doc.slug),
      excerpt: doc.excerpt,
      content: doc.content,
      featuredImage: doc.featuredImage,
      recipe: this.mapRecipeToDomain(doc.recipe),
      category: doc.category ? (doc.category._id ? doc.category._id.toString() : doc.category) : null,
      tags: doc.tags,
      status: BlogStatus.fromString(doc.status),
      rejectionReason: doc.rejectionReason,
      stats: {
        views: doc.stats?.views || 0,
        likes: doc.stats?.likes || 0,
        comments: doc.stats?.comments || 0,
        favorites: doc.stats?.favorites || 0,
      },
      publishedAt: doc.publishedAt,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }

  /**
   * Map Domain Aggregate to Mongoose document data
   */
  toMongoose(plainObject) {
    return {
      _id: plainObject.id,
      author: plainObject.authorId,
      title: plainObject.title,
      slug: plainObject.slug,
      excerpt: plainObject.excerpt,
      content: plainObject.content,
      featuredImage: plainObject.featuredImage,
      recipe: plainObject.recipe,
      category: plainObject.category,
      tags: plainObject.tags,
      status: plainObject.status,
      rejectionReason: plainObject.rejectionReason,
      stats: plainObject.stats,
      publishedAt: plainObject.publishedAt,
      createdAt: plainObject.createdAt,
      updatedAt: plainObject.updatedAt,
    };
  }

  /**
   * Map Mongoose recipe subdocument to Recipe entity
   */
  mapRecipeToDomain(recipeDoc) {
    if (!recipeDoc) return null;

    // Map ingredients
    const ingredients = (recipeDoc.ingredients || []).map((ing) => {
      return new Ingredient(ing.name, parseFloat(ing.amount) || null, ing.unit);
    });

    // Map instructions
    const instructions = (recipeDoc.instructions || []).map((inst) => ({
      step: inst.step,
      content: inst.content,
      image: inst.image,
    }));

    return new Recipe({
      prepTime: recipeDoc.prepTime,
      cookTime: recipeDoc.cookTime,
      servings: recipeDoc.servings,
      difficulty: Difficulty.fromString(recipeDoc.difficulty),
      ingredients,
      instructions,
    });
  }

  /**
   * Increment blog comment count
   */
  async incrementCommentCount(blogId) {
    return this.model.findByIdAndUpdate(
      blogId,
      { $inc: { 'stats.comments': 1 } },
      { new: true }
    );
  }

  /**
   * Decrement blog comment count
   */
  async decrementCommentCount(blogId) {
    return this.model.findByIdAndUpdate(
      blogId,
      { $inc: { 'stats.comments': -1 } },
      { new: true }
    );
  }
}

module.exports = MongoBlogRepository;
