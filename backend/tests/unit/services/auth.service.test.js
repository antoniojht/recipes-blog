/**
 * Tests de auth.service.js
 * Cobertura: 100% (Core function)
 */

const AuthService = require('../../../src/services/auth.service');
const userRepository = require('../../../src/repositories/user.repository');
const { generateTokens, verifyRefreshToken } = require('../../../src/utils/jwt');
const { connectDB, closeDB, clearDB } = require('../../mocks/mockDatabase');

// Mock de dependencias
jest.mock('../../../src/repositories/user.repository');
jest.mock('../../../src/utils/jwt');

describe('AuthService', () => {
  let authService;

  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await closeDB();
  });

  beforeEach(() => {
    authService = require("../../../src/services/auth.service");
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await clearDB();
  });

  // ==================== REGISTER ====================
  describe('register', () => {
    const validEmail = 'test@example.com';
    const validUsername = 'testuser';
    const validPassword = 'Password123';

    // === Caso de éxito ===
    it('should register a new user successfully', async () => {
      // Arrange
      const mockUser = {
        _id: 'user123',
        email: validEmail,
        username: validUsername,
        role: 'user',
        profile: {}
      };
      const mockTokens = {
        accessToken: 'access_token',
        refreshToken: 'refresh_token'
      };

      userRepository.findByEmailOrUsername.mockResolvedValue(null);
      userRepository.create.mockResolvedValue(mockUser);
      generateTokens.mockReturnValue(mockTokens);
      userRepository.updateRefreshToken.mockResolvedValue(true);

      // Act
      const result = await authService.register(validEmail, validUsername, validPassword);

      // Assert
      expect(userRepository.findByEmailOrUsername).toHaveBeenCalledWith(validEmail, validUsername);
      expect(userRepository.create).toHaveBeenCalledWith({
        email: validEmail,
        username: validUsername,
        password: validPassword
      });
      expect(generateTokens).toHaveBeenCalledWith(mockUser._id, mockUser.role);
      expect(userRepository.updateRefreshToken).toHaveBeenCalledWith(mockUser._id, mockTokens.refreshToken);
      expect(result).toEqual({
        user: {
          id: mockUser._id,
          email: mockUser.email,
          username: mockUser.username,
          role: mockUser.role,
          profile: mockUser.profile
        },
        tokens: mockTokens
      });
    });

    // === Casos de error ===
    it('should throw error if email already exists', async () => {
      // Arrange
      const existingUser = {
        email: validEmail,
        username: 'differentuser'
      };
      userRepository.findByEmailOrUsername.mockResolvedValue(existingUser);

      // Act & Assert
      await expect(
        authService.register(validEmail, validUsername, validPassword)
      ).rejects.toEqual({
        statusCode: 400,
        message: 'Email or username is already in use'
      });
      expect(userRepository.create).not.toHaveBeenCalled();
    });

    it('should throw error if username already exists', async () => {
      // Arrange
      const existingUser = {
        email: 'different@example.com',
        username: validUsername
      };
      userRepository.findByEmailOrUsername.mockResolvedValue(existingUser);

      // Act & Assert
      await expect(
        authService.register(validEmail, validUsername, validPassword)
      ).rejects.toEqual({
        statusCode: 400,
        message: 'Email or username is already in use'
      });
    });

    // === Edge cases ===
    it('should handle repository errors during user creation', async () => {
      // Arrange
      userRepository.findByEmailOrUsername.mockResolvedValue(null);
      userRepository.create.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(
        authService.register(validEmail, validUsername, validPassword)
      ).rejects.toThrow('Database error');
    });

    it('should handle empty email', async () => {
      // Arrange
      userRepository.findByEmailOrUsername.mockResolvedValue(null);
      userRepository.create.mockRejectedValue(new Error('Validation error'));

      // Act & Assert
      await expect(
        authService.register('', validUsername, validPassword)
      ).rejects.toThrow();
    });

    it('should handle null values', async () => {
      // Arrange
      userRepository.findByEmailOrUsername.mockResolvedValue(null);
      userRepository.create.mockRejectedValue(new Error('Validation error'));

      // Act & Assert
      await expect(
        authService.register(null, null, null)
      ).rejects.toThrow();
    });
  });

  // ==================== LOGIN ====================
  describe('login', () => {
    const validEmail = 'test@example.com';
    const validPassword = 'Password123';

    // === Caso de éxito ===
    it('should login user successfully', async () => {
      // Arrange
      const mockUser = {
        _id: 'user123',
        email: validEmail,
        username: 'testuser',
        role: 'user',
        status: 'active',
        profile: {},
        stats: { followers: 10 },
        comparePassword: jest.fn().mockResolvedValue(true)
      };
      const mockTokens = {
        accessToken: 'access_token',
        refreshToken: 'refresh_token'
      };

      userRepository.findByEmailWithPassword.mockResolvedValue(mockUser);
      generateTokens.mockReturnValue(mockTokens);
      userRepository.updateRefreshToken.mockResolvedValue(true);

      // Act
      const result = await authService.login(validEmail, validPassword);

      // Assert
      expect(userRepository.findByEmailWithPassword).toHaveBeenCalledWith(validEmail);
      expect(mockUser.comparePassword).toHaveBeenCalledWith(validPassword);
      expect(generateTokens).toHaveBeenCalledWith(mockUser._id, mockUser.role);
      expect(result).toEqual({
        user: {
          id: mockUser._id,
          email: mockUser.email,
          username: mockUser.username,
          role: mockUser.role,
          profile: mockUser.profile,
          stats: mockUser.stats
        },
        tokens: mockTokens
      });
    });

    // === Casos de error ===
    it('should throw error if user not found', async () => {
      // Arrange
      userRepository.findByEmailWithPassword.mockResolvedValue(null);

      // Act & Assert
      await expect(
        authService.login(validEmail, validPassword)
      ).rejects.toEqual({
        statusCode: 401,
        message: 'Invalid email or password'
      });
    });

    it('should throw error if password is incorrect', async () => {
      // Arrange
      const mockUser = {
        comparePassword: jest.fn().mockResolvedValue(false)
      };
      userRepository.findByEmailWithPassword.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(
        authService.login(validEmail, 'WrongPassword123')
      ).rejects.toEqual({
        statusCode: 401,
        message: 'Invalid email or password'
      });
    });

    it('should throw error if account is suspended', async () => {
      // Arrange
      const mockUser = {
        status: 'suspended',
        comparePassword: jest.fn().mockResolvedValue(true)
      };
      userRepository.findByEmailWithPassword.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(
        authService.login(validEmail, validPassword)
      ).rejects.toEqual({
        statusCode: 403,
        message: 'Your account has been suspended'
      });
    });

    it('should throw error if account is inactive', async () => {
      // Arrange
      const mockUser = {
        status: 'inactive',
        comparePassword: jest.fn().mockResolvedValue(true)
      };
      userRepository.findByEmailWithPassword.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(
        authService.login(validEmail, validPassword)
      ).rejects.toEqual({
        statusCode: 403,
        message: 'Your account has been suspended'
      });
    });

    // === Edge cases ===
    it('should handle comparePassword throwing error', async () => {
      // Arrange
      const mockUser = {
        comparePassword: jest.fn().mockRejectedValue(new Error('Password comparison failed'))
      };
      userRepository.findByEmailWithPassword.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(
        authService.login(validEmail, validPassword)
      ).rejects.toThrow('Password comparison failed');
    });

    it('should handle empty email', async () => {
      // Arrange
      userRepository.findByEmailWithPassword.mockResolvedValue(null);

      // Act & Assert
      await expect(
        authService.login('', validPassword)
      ).rejects.toEqual({
        statusCode: 401,
        message: 'Invalid email or password'
      });
    });

    it('should handle null password', async () => {
      // Arrange
      userRepository.findByEmailWithPassword.mockResolvedValue(null);

      // Act & Assert
      await expect(
        authService.login(validEmail, null)
      ).rejects.toEqual({
        statusCode: 401,
        message: 'Invalid email or password'
      });
    });
  });

  // ==================== LOGOUT ====================
  describe('logout', () => {
    // === Caso de éxito ===
    it('should logout user successfully', async () => {
      // Arrange
      const userId = 'user123';
      userRepository.updateById.mockResolvedValue(true);

      // Act
      await authService.logout(userId);

      // Assert
      expect(userRepository.updateById).toHaveBeenCalledWith(userId, { refreshToken: null });
    });

    // === Edge cases ===
    it('should handle repository error during logout', async () => {
      // Arrange
      const userId = 'user123';
      userRepository.updateById.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(
        authService.logout(userId)
      ).rejects.toThrow('Database error');
    });

    it('should handle null userId', async () => {
      // Arrange
      userRepository.updateById.mockResolvedValue(true);

      // Act
      await authService.logout(null);

      // Assert
      expect(userRepository.updateById).toHaveBeenCalledWith(null, { refreshToken: null });
    });

    it('should handle undefined userId', async () => {
      // Arrange
      userRepository.updateById.mockResolvedValue(true);

      // Act
      await authService.logout(undefined);

      // Assert
      expect(userRepository.updateById).toHaveBeenCalledWith(undefined, { refreshToken: null });
    });
  });

  // ==================== REFRESH ACCESS TOKEN ====================
  describe('refreshAccessToken', () => {
    const validRefreshToken = 'valid_refresh_token';

    // === Caso de éxito ===
    it('should refresh access token successfully', async () => {
      // Arrange
      const mockDecoded = { userId: 'user123' };
      const mockUser = {
        _id: 'user123',
        refreshToken: validRefreshToken,
        status: 'active',
        role: 'user'
      };
      const mockNewTokens = {
        accessToken: 'new_access_token',
        refreshToken: 'new_refresh_token'
      };

      verifyRefreshToken.mockReturnValue(mockDecoded);
      userRepository.findByIdWithRefreshToken.mockResolvedValue(mockUser);
      generateTokens.mockReturnValue(mockNewTokens);
      userRepository.updateRefreshToken.mockResolvedValue(true);

      // Act
      const result = await authService.refreshAccessToken(validRefreshToken);

      // Assert
      expect(verifyRefreshToken).toHaveBeenCalledWith(validRefreshToken);
      expect(userRepository.findByIdWithRefreshToken).toHaveBeenCalledWith(mockDecoded.userId);
      expect(generateTokens).toHaveBeenCalledWith(mockUser._id, mockUser.role);
      expect(userRepository.updateRefreshToken).toHaveBeenCalledWith(mockUser._id, mockNewTokens.refreshToken);
      expect(result).toEqual(mockNewTokens);
    });

    // === Casos de error ===
    it('should throw error if refresh token is invalid', async () => {
      // Arrange
      verifyRefreshToken.mockImplementation(() => {
        throw { statusCode: 401, message: 'Invalid refresh token' };
      });

      // Act & Assert
      await expect(
        authService.refreshAccessToken('invalid_token')
      ).rejects.toEqual({
        statusCode: 401,
        message: 'Invalid refresh token'
      });
    });

    it('should throw error if user not found', async () => {
      // Arrange
      const mockDecoded = { userId: 'user123' };
      verifyRefreshToken.mockReturnValue(mockDecoded);
      userRepository.findByIdWithRefreshToken.mockResolvedValue(null);

      // Act & Assert
      await expect(
        authService.refreshAccessToken(validRefreshToken)
      ).rejects.toEqual({
        statusCode: 401,
        message: 'Invalid refresh token'
      });
    });

    it('should throw error if refresh token does not match', async () => {
      // Arrange
      const mockDecoded = { userId: 'user123' };
      const mockUser = {
        _id: 'user123',
        refreshToken: 'different_token',
        status: 'active'
      };
      verifyRefreshToken.mockReturnValue(mockDecoded);
      userRepository.findByIdWithRefreshToken.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(
        authService.refreshAccessToken(validRefreshToken)
      ).rejects.toEqual({
        statusCode: 401,
        message: 'Invalid refresh token'
      });
    });

    it('should throw error if account is not active', async () => {
      // Arrange
      const mockDecoded = { userId: 'user123' };
      const mockUser = {
        _id: 'user123',
        refreshToken: validRefreshToken,
        status: 'suspended'
      };
      verifyRefreshToken.mockReturnValue(mockDecoded);
      userRepository.findByIdWithRefreshToken.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(
        authService.refreshAccessToken(validRefreshToken)
      ).rejects.toEqual({
        statusCode: 403,
        message: 'Account is not active'
      });
    });

    // === Edge cases ===
    it('should handle null refresh token', async () => {
      // Arrange
      verifyRefreshToken.mockImplementation(() => {
        throw { statusCode: 401, message: 'Invalid refresh token' };
      });

      // Act & Assert
      await expect(
        authService.refreshAccessToken(null)
      ).rejects.toBeDefined();
    });

    it('should handle empty refresh token', async () => {
      // Arrange
      verifyRefreshToken.mockImplementation(() => {
        throw { statusCode: 401, message: 'Invalid refresh token' };
      });

      // Act & Assert
      await expect(
        authService.refreshAccessToken('')
      ).rejects.toBeDefined();
    });
  });

  // ==================== GET USER PROFILE ====================
  describe('getUserProfile', () => {
    // === Caso de éxito ===
    it('should get user profile successfully', async () => {
      // Arrange
      const userId = 'user123';
      const mockUser = {
        _id: userId,
        email: 'test@example.com',
        username: 'testuser',
        role: 'user',
        profile: { bio: 'Test bio' },
        stats: { followers: 10 },
        status: 'active',
        emailVerified: true,
        createdAt: new Date('2024-01-01')
      };
      userRepository.findById.mockResolvedValue(mockUser);

      // Act
      const result = await authService.getUserProfile(userId);

      // Assert
      expect(userRepository.findById).toHaveBeenCalledWith(userId);
      expect(result).toEqual({
        id: userId,
        email: 'test@example.com',
        username: 'testuser',
        role: 'user',
        profile: { bio: 'Test bio' },
        stats: { followers: 10 },
        status: 'active',
        emailVerified: true,
        createdAt: mockUser.createdAt
      });
    });

    // === Casos de error ===
    it('should throw error if user not found', async () => {
      // Arrange
      const userId = 'nonexistent';
      userRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        authService.getUserProfile(userId)
      ).rejects.toEqual({
        statusCode: 404,
        message: 'User not found'
      });
    });

    // === Edge cases ===
    it('should handle null userId', async () => {
      // Arrange
      userRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        authService.getUserProfile(null)
      ).rejects.toEqual({
        statusCode: 404,
        message: 'User not found'
      });
    });

    it('should handle undefined userId', async () => {
      // Arrange
      userRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        authService.getUserProfile(undefined)
      ).rejects.toEqual({
        statusCode: 404,
        message: 'User not found'
      });
    });

    it('should handle repository error', async () => {
      // Arrange
      const userId = 'user123';
      userRepository.findById.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(
        authService.getUserProfile(userId)
      ).rejects.toThrow('Database error');
    });
  });
});
