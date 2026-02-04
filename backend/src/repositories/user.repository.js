/**
 * Repository pattern for User model
 * Abstraction layer between controllers and database
 * Follows Dependency Inversion Principle (DIP)
 */

const { User } = require('../models/User');

class UserRepository {
  /**
   * Find user by email
   */
  async findByEmail(email) {
    return User.findOne({ email });
  }

  /**
   * Find user by email with password field
   */
  async findByEmailWithPassword(email) {
    return User.findOne({ email }).select('+password');
  }

  /**
   * Find user by ID
   */
  async findById(id) {
    return User.findById(id);
  }

  /**
   * Find user by username
   */
  async findByUsername(username) {
    return User.findOne({ username });
  }

  /**
   * Find user by email or username
   */
  async findByEmailOrUsername(email, username) {
    return User.findOne({
      $or: [{ email }, { username }],
    });
  }

  /**
   * Create new user
   */
  async create(userData) {
    return User.create(userData);
  }

  /**
   * Update user by ID
   */
  async updateById(id, updates) {
    return User.findByIdAndUpdate(id, updates, { new: true });
  }

  /**
   * Update user refresh token
   */
  async updateRefreshToken(userId, refreshToken) {
    const user = await User.findById(userId);
    if (user) {
      user.refreshToken = refreshToken;
      await user.save();
    }
    return user;
  }

  /**
   * Find user by ID with refresh token
   */
  async findByIdWithRefreshToken(userId) {
    return User.findById(userId).select('+refreshToken');
  }

  /**
   * Update user stats
   */
  async incrementStats(userId, stats) {
    return User.findByIdAndUpdate(userId, { $inc: stats });
  }

  /**
   * Find users with filters
   */
  async find(query, options = {}) {
    const { skip = 0, limit = 20, sort = { createdAt: -1 }, select } = options;
    
    let queryBuilder = User.find(query);
    
    if (select) queryBuilder = queryBuilder.select(select);
    
    return queryBuilder
      .sort(sort)
      .skip(skip)
      .limit(limit);
  }

  /**
   * Count documents
   */
  async count(query) {
    return User.countDocuments(query);
  }
}

module.exports = new UserRepository();
