/**
 * Tests de user.repository.js
 * Cobertura: 100% (Core function)
 */

const UserRepository = require('../../../src/repositories/user.repository');
const { User } = require('../../../src/models/User');
const { connectDB, closeDB, clearDB } = require('../../mocks/mockDatabase');

// Mock del modelo User
jest.mock('../../../src/models/User');

describe('UserRepository', () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await closeDB();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await clearDB();
  });

  // ==================== FIND BY EMAIL ====================
  describe('findByEmail', () => {
    it('should find user by email successfully', async () => {
      // Arrange
      const email = 'test@example.com';
      const mockUser = { _id: 'user123', email };
      User.findOne.mockReturnValue(mockUser);

      // Act
      const result = await UserRepository.findByEmail(email);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({ email });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      // Arrange
      User.findOne.mockReturnValue(null);

      // Act
      const result = await UserRepository.findByEmail('nonexistent@example.com');

      // Assert
      expect(result).toBeNull();
    });

    it('should handle null email', async () => {
      // Arrange
      User.findOne.mockReturnValue(null);

      // Act
      await UserRepository.findByEmail(null);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({ email: null });
    });
  });

  // ==================== FIND BY EMAIL WITH PASSWORD ====================
  describe('findByEmailWithPassword', () => {
    it('should find user with password field', async () => {
      // Arrange
      const email = 'test@example.com';
      const mockUser = { _id: 'user123', email, password: 'hashed' };
      const mockSelect = jest.fn().mockResolvedValue(mockUser);
      User.findOne.mockReturnValue({ select: mockSelect });

      // Act
      const result = await UserRepository.findByEmailWithPassword(email);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({ email });
      expect(mockSelect).toHaveBeenCalledWith('+password');
      expect(result).toEqual(mockUser);
    });

    it('should handle empty string', async () => {
      // Arrange
      const mockSelect = jest.fn().mockResolvedValue(null);
      User.findOne.mockReturnValue({ select: mockSelect });

      // Act
      await UserRepository.findByEmailWithPassword('');

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({ email: '' });
    });
  });

  // ==================== FIND BY ID ====================
  describe('findById', () => {
    it('should find user by ID successfully', async () => {
      // Arrange
      const userId = 'user123';
      const mockUser = { _id: userId, username: 'testuser' };
      User.findById.mockResolvedValue(mockUser);

      // Act
      const result = await UserRepository.findById(userId);

      // Assert
      expect(User.findById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      // Arrange
      User.findById.mockResolvedValue(null);

      // Act
      const result = await UserRepository.findById('nonexistent');

      // Assert
      expect(result).toBeNull();
    });

    it('should handle null ID', async () => {
      // Arrange
      User.findById.mockResolvedValue(null);

      // Act
      await UserRepository.findById(null);

      // Assert
      expect(User.findById).toHaveBeenCalledWith(null);
    });
  });

  // ==================== FIND BY USERNAME ====================
  describe('findByUsername', () => {
    it('should find user by username successfully', async () => {
      // Arrange
      const username = 'testuser';
      const mockUser = { _id: 'user123', username };
      User.findOne.mockReturnValue(mockUser);

      // Act
      const result = await UserRepository.findByUsername(username);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({ username });
      expect(result).toEqual(mockUser);
    });

    it('should handle special characters in username', async () => {
      // Arrange
      const username = 'user_123';
      User.findOne.mockReturnValue(null);

      // Act
      await UserRepository.findByUsername(username);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({ username });
    });
  });

  // ==================== FIND BY EMAIL OR USERNAME ====================
  describe('findByEmailOrUsername', () => {
    it('should find user by email or username', async () => {
      // Arrange
      const email = 'test@example.com';
      const username = 'testuser';
      const mockUser = { _id: 'user123', email, username };
      User.findOne.mockReturnValue(mockUser);

      // Act
      const result = await UserRepository.findByEmailOrUsername(email, username);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({
        $or: [{ email }, { username }]
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null if neither found', async () => {
      // Arrange
      User.findOne.mockReturnValue(null);

      // Act
      const result = await UserRepository.findByEmailOrUsername('no@example.com', 'nouser');

      // Assert
      expect(result).toBeNull();
    });

    it('should handle null values', async () => {
      // Arrange
      User.findOne.mockReturnValue(null);

      // Act
      await UserRepository.findByEmailOrUsername(null, null);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({
        $or: [{ email: null }, { username: null }]
      });
    });
  });

  // ==================== CREATE ====================
  describe('create', () => {
    it('should create user successfully', async () => {
      // Arrange
      const userData = {
        email: 'new@example.com',
        username: 'newuser',
        password: 'Password123'
      };
      const mockUser = { _id: 'user123', ...userData };
      User.create.mockResolvedValue(mockUser);

      // Act
      const result = await UserRepository.create(userData);

      // Assert
      expect(User.create).toHaveBeenCalledWith(userData);
      expect(result).toEqual(mockUser);
    });

    it('should handle empty userData', async () => {
      // Arrange
      User.create.mockResolvedValue({});

      // Act
      await UserRepository.create({});

      // Assert
      expect(User.create).toHaveBeenCalledWith({});
    });

    it('should handle database error', async () => {
      // Arrange
      User.create.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(
        UserRepository.create({ email: 'test@example.com' })
      ).rejects.toThrow('Database error');
    });
  });

  // ==================== UPDATE BY ID ====================
  describe('updateById', () => {
    it('should update user successfully', async () => {
      // Arrange
      const userId = 'user123';
      const updates = { bio: 'New bio' };
      const mockUpdatedUser = { _id: userId, ...updates };
      User.findByIdAndUpdate.mockResolvedValue(mockUpdatedUser);

      // Act
      const result = await UserRepository.updateById(userId, updates);

      // Assert
      expect(User.findByIdAndUpdate).toHaveBeenCalledWith(userId, updates, { new: true });
      expect(result).toEqual(mockUpdatedUser);
    });

    it('should return null if user not found', async () => {
      // Arrange
      User.findByIdAndUpdate.mockResolvedValue(null);

      // Act
      const result = await UserRepository.updateById('nonexistent', {});

      // Assert
      expect(result).toBeNull();
    });

    it('should handle empty updates', async () => {
      // Arrange
      const userId = 'user123';
      User.findByIdAndUpdate.mockResolvedValue({ _id: userId });

      // Act
      await UserRepository.updateById(userId, {});

      // Assert
      expect(User.findByIdAndUpdate).toHaveBeenCalledWith(userId, {}, { new: true });
    });
  });

  // ==================== UPDATE REFRESH TOKEN ====================
  describe('updateRefreshToken', () => {
    it('should update refresh token successfully', async () => {
      // Arrange
      const userId = 'user123';
      const refreshToken = 'new_refresh_token';
      const mockUser = {
        _id: userId,
        refreshToken: null,
        save: jest.fn().mockResolvedValue(true)
      };
      User.findById.mockResolvedValue(mockUser);

      // Act
      const result = await UserRepository.updateRefreshToken(userId, refreshToken);

      // Assert
      expect(User.findById).toHaveBeenCalledWith(userId);
      expect(mockUser.refreshToken).toBe(refreshToken);
      expect(mockUser.save).toHaveBeenCalled();
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      // Arrange
      User.findById.mockResolvedValue(null);

      // Act
      const result = await UserRepository.updateRefreshToken('nonexistent', 'token');

      // Assert
      expect(result).toBeNull();
    });

    it('should handle save error', async () => {
      // Arrange
      const mockUser = {
        _id: 'user123',
        save: jest.fn().mockRejectedValue(new Error('Save error'))
      };
      User.findById.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(
        UserRepository.updateRefreshToken('user123', 'token')
      ).rejects.toThrow('Save error');
    });
  });

  // ==================== FIND BY ID WITH REFRESH TOKEN ====================
  describe('findByIdWithRefreshToken', () => {
    it('should find user with refresh token field', async () => {
      // Arrange
      const userId = 'user123';
      const mockUser = { _id: userId, refreshToken: 'token' };
      const mockSelect = jest.fn().mockResolvedValue(mockUser);
      User.findById.mockReturnValue({ select: mockSelect });

      // Act
      const result = await UserRepository.findByIdWithRefreshToken(userId);

      // Assert
      expect(User.findById).toHaveBeenCalledWith(userId);
      expect(mockSelect).toHaveBeenCalledWith('+refreshToken');
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      // Arrange
      const mockSelect = jest.fn().mockResolvedValue(null);
      User.findById.mockReturnValue({ select: mockSelect });

      // Act
      const result = await UserRepository.findByIdWithRefreshToken('nonexistent');

      // Assert
      expect(result).toBeNull();
    });
  });

  // ==================== INCREMENT STATS ====================
  describe('incrementStats', () => {
    it('should increment user stats successfully', async () => {
      // Arrange
      const userId = 'user123';
      const stats = { 'stats.blogsCount': 1 };
      const mockUser = { _id: userId, stats: { blogsCount: 6 } };
      User.findByIdAndUpdate.mockResolvedValue(mockUser);

      // Act
      const result = await UserRepository.incrementStats(userId, stats);

      // Assert
      expect(User.findByIdAndUpdate).toHaveBeenCalledWith(userId, { $inc: stats });
      expect(result).toEqual(mockUser);
    });

    it('should handle negative increments (decrement)', async () => {
      // Arrange
      const userId = 'user123';
      const stats = { 'stats.blogsCount': -1 };
      User.findByIdAndUpdate.mockResolvedValue({ _id: userId });

      // Act
      await UserRepository.incrementStats(userId, stats);

      // Assert
      expect(User.findByIdAndUpdate).toHaveBeenCalledWith(userId, { $inc: stats });
    });

    it('should handle multiple stats increment', async () => {
      // Arrange
      const userId = 'user123';
      const stats = {
        'stats.blogsCount': 1,
        'stats.followersCount': 1
      };
      User.findByIdAndUpdate.mockResolvedValue({ _id: userId });

      // Act
      await UserRepository.incrementStats(userId, stats);

      // Assert
      expect(User.findByIdAndUpdate).toHaveBeenCalledWith(userId, { $inc: stats });
    });
  });

  // ==================== FIND ====================
  describe('find', () => {
    it('should find users with default options', async () => {
      // Arrange
      const query = { role: 'user' };
      const mockUsers = [{ _id: 'user1' }, { _id: 'user2' }];
      const mockLimit = jest.fn().mockResolvedValue(mockUsers);
      const mockSkip = jest.fn().mockReturnValue({ limit: mockLimit });
      const mockSort = jest.fn().mockReturnValue({ skip: mockSkip, limit: mockLimit });
      const mockFind = jest.fn().mockReturnValue({ sort: mockSort, skip: mockSkip, limit: mockLimit });
      User.find = mockFind;

      // Act
      const result = await UserRepository.find(query);

      // Assert
      expect(User.find).toHaveBeenCalledWith(query);
      expect(result).toEqual(mockUsers);
    });

    it('should apply custom skip, limit, and sort', async () => {
      // Arrange
      const query = {};
      const options = {
        skip: 20,
        limit: 50,
        sort: { username: 1 }
      };
      const mockLimit = jest.fn().mockResolvedValue([]);
      const mockSkip = jest.fn().mockReturnValue({ limit: mockLimit });
      const mockSort = jest.fn().mockReturnValue({ skip: mockSkip, limit: mockLimit });
      User.find = jest.fn().mockReturnValue({ sort: mockSort, skip: mockSkip, limit: mockLimit });

      // Act
      await UserRepository.find(query, options);

      // Assert
      expect(mockSort).toHaveBeenCalledWith(options.sort);
      expect(mockSkip).toHaveBeenCalledWith(options.skip);
      expect(mockLimit).toHaveBeenCalledWith(options.limit);
    });

    it('should apply select option', async () => {
      // Arrange
      const query = {};
      const options = { select: 'username email' };
      const mockLimit = jest.fn().mockResolvedValue([]);
      const mockSkip = jest.fn().mockReturnValue({ limit: mockLimit });
      const mockSort = jest.fn().mockReturnValue({ skip: mockSkip, limit: mockLimit });
      const mockSelect = jest.fn().mockReturnValue({ sort: mockSort, skip: mockSkip, limit: mockLimit });
      User.find = jest.fn().mockReturnValue({ select: mockSelect, sort: mockSort, skip: mockSkip, limit: mockLimit });

      // Act
      await UserRepository.find(query, options);

      // Assert
      expect(mockSelect).toHaveBeenCalledWith(options.select);
    });
  });

  // ==================== COUNT ====================
  describe('count', () => {
    it('should count users successfully', async () => {
      // Arrange
      const query = { role: 'user' };
      User.countDocuments = jest.fn().mockResolvedValue(42);

      // Act
      const result = await UserRepository.count(query);

      // Assert
      expect(User.countDocuments).toHaveBeenCalledWith(query);
      expect(result).toBe(42);
    });

    it('should return zero for empty result', async () => {
      // Arrange
      User.countDocuments = jest.fn().mockResolvedValue(0);

      // Act
      const result = await UserRepository.count({});

      // Assert
      expect(result).toBe(0);
    });

    it('should handle empty query', async () => {
      // Arrange
      User.countDocuments = jest.fn().mockResolvedValue(100);

      // Act
      await UserRepository.count({});

      // Assert
      expect(User.countDocuments).toHaveBeenCalledWith({});
    });
  });
});
