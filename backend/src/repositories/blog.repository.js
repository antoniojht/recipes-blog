/**
 * Repository pattern for Blog model
 * Abstraction layer between controllers and database
 * Follows Dependency Inversion Principle (DIP)
 */

const { Blog } = require('../models/Blog');

class BlogRepository {
  /**
   * Find blog by ID
   */
  async findById(id, populate = true) {
    let query = Blog.findById(id);
    
    if (populate) {
      query = query
        .populate('author', 'username profile.displayName profile.avatar profile.bio')
        .populate('category', 'name slug');
    }
    
    return query;
  }

  /**
   * Find blog by slug
   */
  async findBySlug(slug, populate = true) {
    let query = Blog.findOne({ slug });
    
    if (populate) {
      query = query
        .populate('author', 'username profile.displayName profile.avatar profile.bio')
        .populate('category', 'name slug');
    }
    
    return query;
  }

  /**
   * Create new blog
   */
  async create(blogData) {
    return Blog.create(blogData);
  }

  /**
   * Update blog by ID
   */
  async updateById(id, updates) {
    return Blog.findByIdAndUpdate(id, updates, { new: true });
  }

  /**
   * Delete blog by ID
   */
  async deleteById(id) {
    return Blog.findByIdAndDelete(id);
  }

  /**
   * Find blogs with filters and pagination
   */
  async find(query, options = {}) {
    const { 
      skip = 0, 
      limit = 10, 
      sort = { publishedAt: -1 },
      select,
      populate = true 
    } = options;
    
    let queryBuilder = Blog.find(query);
    
    if (populate) {
      queryBuilder = queryBuilder
        .populate('author', 'username profile.displayName profile.avatar')
        .populate('category', 'name slug');
    }
    
    if (select) {
      queryBuilder = queryBuilder.select(select);
    }
    
    return queryBuilder
      .sort(sort)
      .skip(skip)
      .limit(limit);
  }

  /**
   * Count documents
   */
  async count(query) {
    return Blog.countDocuments(query);
  }

  /**
   * Increment blog stats
   */
  async incrementStats(blogId, stats) {
    return Blog.findByIdAndUpdate(blogId, { $inc: stats });
  }

  /**
   * Find and count (for pagination)
   */
  async findAndCount(query, options = {}) {
    const [items, total] = await Promise.all([
      this.find(query, options),
      this.count(query)
    ]);

    return { items, total };
  }
}

module.exports = new BlogRepository();
