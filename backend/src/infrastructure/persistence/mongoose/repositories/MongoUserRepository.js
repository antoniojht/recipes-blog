const IUserRepository = require('../../../../domain/user/repositories/IUserRepository');
const User = require('../../../../domain/user/aggregates/User.aggregate');
const UserProfile = require('../../../../domain/user/entities/UserProfile.entity');
const { Email, Username, Password, UserRole, UserStatus } = require('../../../../domain/user/value-objects');
const { User: UserModel } = require('../../../../models/User');

/**
 * MongoDB implementation of User Repository
 *
 * Adapts Mongoose persistence to domain aggregates.
 * Maps between Mongoose documents and User domain objects.
 */
class MongoUserRepository extends IUserRepository {
  constructor() {
    super();
    this.model = UserModel;
  }

  /**
   * Find a user by ID
   */
  async findById(id) {
    const doc = await this.model.findById(id).select('+password +refreshToken').exec();
    return doc ? this.toDomain(doc) : null;
  }

  /**
   * Find a user by email
   */
  async findByEmail(email) {
    const emailString = email instanceof Email ? email.toString() : email;
    const doc = await this.model.findOne({ email: emailString }).select('+password +refreshToken').exec();
    return doc ? this.toDomain(doc) : null;
  }

  /**
   * Find a user by username
   */
  async findByUsername(username) {
    const usernameString = username instanceof Username ? username.toString() : username;
    const doc = await this.model.findOne({ username: usernameString }).select('+password +refreshToken').exec();
    return doc ? this.toDomain(doc) : null;
  }

  /**
   * Find a user by refresh token
   */
  async findByRefreshToken(refreshToken) {
    const doc = await this.model.findOne({ refreshToken }).select('+password +refreshToken').exec();
    return doc ? this.toDomain(doc) : null;
  }

  /**
   * Check if email exists
   */
  async existsByEmail(email, excludeId = null) {
    const emailString = email instanceof Email ? email.toString() : email;
    const query = { email: emailString };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const count = await this.model.countDocuments(query);
    return count > 0;
  }

  /**
   * Check if username exists
   */
  async existsByUsername(username, excludeId = null) {
    const usernameString = username instanceof Username ? username.toString() : username;
    const query = { username: usernameString };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const count = await this.model.countDocuments(query);
    return count > 0;
  }

  /**
   * Save user (create or update)
   */
  async save(user, session = null) {
    const plainObject = user.toPlainObject();
    const docData = this.toMongoose(plainObject);

    let doc;
    if (user.id) {
      // Update existing
      doc = await this.model.findByIdAndUpdate(user.id, docData, {
        new: true,
        runValidators: false, // We already validated in domain
        session,
      }).select('+password +refreshToken');
    } else {
      // Create new
      const newDoc = new this.model(docData);
      doc = await newDoc.save({ session, validateBeforeSave: false });
    }

    return this.toDomain(doc);
  }

  /**
   * Delete user by ID
   */
  async delete(id, session = null) {
    const result = await this.model.findByIdAndDelete(id, { session });
    return !!result;
  }

  /**
   * Find multiple users with filters
   */
  async findMany(filters = {}, options = {}) {
    const { search, role, status } = filters;
    const { page = 1, limit = 10, sort = 'createdAt', order = 'desc' } = options;

    // Build query
    const query = {};

    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'profile.displayName': { $regex: search, $options: 'i' } },
      ];
    }

    if (role) {
      query.role = role;
    }

    if (status) {
      query.status = status;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    const sortOrder = order === 'asc' ? 1 : -1;
    const sortObj = { [sort]: sortOrder };

    // Execute query (don't select password)
    const [docs, total] = await Promise.all([
      this.model.find(query).sort(sortObj).skip(skip).limit(Math.min(limit, 100)).exec(),
      this.model.countDocuments(query),
    ]);

    const users = docs.map((doc) => this.toDomain(doc));
    const totalPages = Math.ceil(total / limit);

    return {
      users,
      total,
      page,
      totalPages,
    };
  }

  /**
   * Increment blogs count atomically
   */
  async incrementBlogsCount(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.blogsCount': 1 } });
  }

  /**
   * Decrement blogs count atomically
   */
  async decrementBlogsCount(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.blogsCount': -1 } });
  }

  /**
   * Increment followers count atomically
   */
  async incrementFollowersCount(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.followersCount': 1 } });
  }

  /**
   * Decrement followers count atomically
   */
  async decrementFollowersCount(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.followersCount': -1 } });
  }

  /**
   * Increment following count atomically
   */
  async incrementFollowingCount(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.followingCount': 1 } });
  }

  /**
   * Decrement following count atomically
   */
  async decrementFollowingCount(id) {
    await this.model.findByIdAndUpdate(id, { $inc: { 'stats.followingCount': -1 } });
  }

  /**
   * Map Mongoose document to Domain Aggregate
   */
  toDomain(doc) {
    return User.reconstitute({
      id: doc._id.toString(),
      email: Email.fromString(doc.email),
      username: Username.fromString(doc.username),
      password: doc.password ? Password.fromHash(doc.password) : null,
      role: UserRole.fromString(doc.role),
      profile: UserProfile.fromPlainObject(doc.profile),
      stats: doc.stats || { blogsCount: 0, followersCount: 0, followingCount: 0 },
      status: UserStatus.fromString(doc.status),
      refreshToken: doc.refreshToken || null,
      emailVerified: doc.emailVerified || false,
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
      email: plainObject.email,
      username: plainObject.username,
      password: plainObject.password,
      role: plainObject.role,
      profile: plainObject.profile,
      stats: plainObject.stats,
      status: plainObject.status,
      refreshToken: plainObject.refreshToken,
      emailVerified: plainObject.emailVerified,
      createdAt: plainObject.createdAt,
      updatedAt: plainObject.updatedAt,
    };
  }
}

module.exports = MongoUserRepository;
