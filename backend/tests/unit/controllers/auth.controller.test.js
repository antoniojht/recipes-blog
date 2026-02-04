/**
 * Tests de auth.controller.js
 * Cobertura: 80% (Controller HTTP layer)
 */

const authController = require('../../../src/controllers/auth.controller');
const authService = require('../../../src/services/auth.service');
const { mockRequest, mockResponse, mockNext } = require('../../helpers/testHelpers');

// Mock del servicio
jest.mock('../../../src/services/auth.service');

describe('AuthController', () => {
  let req, res, next;

  beforeEach(() => {
    req = mockRequest();
    res = mockResponse();
    next = mockNext();
    jest.clearAllMocks();
  });

  // ==================== REGISTER ====================
  describe('register', () => {
    // === Caso de éxito ===
    it('should register user successfully', async () => {
      // Arrange
      req.body = {
        email: 'test@example.com',
        username: 'testuser',
        password: 'Password123'
      };
      const mockResult = {
        user: {
          id: 'user123',
          email: req.body.email,
          username: req.body.username
        },
        tokens: {
          accessToken: 'access_token',
          refreshToken: 'refresh_token'
        }
      };
      authService.register.mockResolvedValue(mockResult);

      // Act
      await authController.register(req, res);

      // Assert
      expect(authService.register).toHaveBeenCalledWith(
        req.body.email,
        req.body.username,
        req.body.password
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Registration successful',
        user: mockResult.user,
        accessToken: mockResult.tokens.accessToken,
        refreshToken: mockResult.tokens.refreshToken
      });
    });

    // === Casos de error ===
    it('should handle email already exists error', async () => {
      // Arrange
      req.body = {
        email: 'existing@example.com',
        username: 'testuser',
        password: 'Password123'
      };
      authService.register.mockRejectedValue({
        statusCode: 400,
        message: 'This email is already registered'
      });

      // Act
      await authController.register(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'This email is already registered'
      });
    });

    it('should handle service errors with default 500', async () => {
      // Arrange
      req.body = { email: 'test@example.com', username: 'test', password: 'pass' };
      authService.register.mockRejectedValue(new Error('Database error'));

      // Act
      await authController.register(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Database error'
      });
    });
  });

  // ==================== LOGIN ====================
  describe('login', () => {
    // === Caso de éxito ===
    it('should login user successfully', async () => {
      // Arrange
      req.body = {
        email: 'test@example.com',
        password: 'Password123'
      };
      const mockResult = {
        user: {
          id: 'user123',
          email: req.body.email,
          username: 'testuser'
        },
        tokens: {
          accessToken: 'access_token',
          refreshToken: 'refresh_token'
        }
      };
      authService.login.mockResolvedValue(mockResult);

      // Act
      await authController.login(req, res);

      // Assert
      expect(authService.login).toHaveBeenCalledWith(
        req.body.email,
        req.body.password
      );
      expect(res.json).toHaveBeenCalledWith({
        message: 'Login successful',
        user: mockResult.user,
        accessToken: mockResult.tokens.accessToken,
        refreshToken: mockResult.tokens.refreshToken
      });
    });

    // === Casos de error ===
    it('should handle invalid credentials error', async () => {
      // Arrange
      req.body = {
        email: 'test@example.com',
        password: 'WrongPassword'
      };
      authService.login.mockRejectedValue({
        statusCode: 401,
        message: 'Invalid email or password'
      });

      // Act
      await authController.login(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Invalid email or password'
      });
    });

    it('should handle account suspended error', async () => {
      // Arrange
      req.body = { email: 'suspended@example.com', password: 'password' };
      authService.login.mockRejectedValue({
        statusCode: 403,
        message: 'Your account has been suspended'
      });

      // Act
      await authController.login(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Your account has been suspended'
      });
    });
  });

  // ==================== LOGOUT ====================
  describe('logout', () => {
    // === Caso de éxito ===
    it('should logout user successfully', async () => {
      // Arrange
      req.userId = 'user123';
      authService.logout.mockResolvedValue();

      // Act
      await authController.logout(req, res);

      // Assert
      expect(authService.logout).toHaveBeenCalledWith(req.userId);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Logged out successfully'
      });
    });

    it('should handle logout without userId', async () => {
      // Arrange
      req.userId = null;

      // Act
      await authController.logout(req, res);

      // Assert
      expect(authService.logout).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        message: 'Logged out successfully'
      });
    });

    // === Casos de error ===
    it('should handle logout service error', async () => {
      // Arrange
      req.userId = 'user123';
      authService.logout.mockRejectedValue(new Error('Database error'));

      // Act
      await authController.logout(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error logging out'
      });
    });
  });

  // ==================== REFRESH TOKEN ====================
  describe('refreshToken', () => {
    // === Caso de éxito ===
    it('should refresh token successfully', async () => {
      // Arrange
      req.body = { refreshToken: 'valid_refresh_token' };
      const mockTokens = {
        accessToken: 'new_access_token',
        refreshToken: 'new_refresh_token'
      };
      authService.refreshAccessToken.mockResolvedValue(mockTokens);

      // Act
      await authController.refreshToken(req, res);

      // Assert
      expect(authService.refreshAccessToken).toHaveBeenCalledWith(req.body.refreshToken);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Token refreshed',
        accessToken: mockTokens.accessToken,
        refreshToken: mockTokens.refreshToken
      });
    });

    // === Casos de error ===
    it('should handle missing refresh token', async () => {
      // Arrange
      req.body = {};

      // Act
      await authController.refreshToken(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Refresh token required'
      });
      expect(authService.refreshAccessToken).not.toHaveBeenCalled();
    });

    it('should handle invalid refresh token', async () => {
      // Arrange
      req.body = { refreshToken: 'invalid_token' };
      authService.refreshAccessToken.mockRejectedValue({
        statusCode: 401,
        message: 'Invalid refresh token'
      });

      // Act
      await authController.refreshToken(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Invalid refresh token'
      });
    });

    it('should handle expired refresh token', async () => {
      // Arrange
      req.body = { refreshToken: 'expired_token' };
      authService.refreshAccessToken.mockRejectedValue({
        statusCode: 401,
        message: 'Token expired'
      });

      // Act
      await authController.refreshToken(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  // ==================== GET ME ====================
  describe('getMe', () => {
    // === Caso de éxito ===
    it('should get user profile successfully', async () => {
      // Arrange
      req.userId = 'user123';
      const mockUser = {
        _id: 'user123',
        email: 'test@example.com',
        username: 'testuser',
        bio: 'Test bio'
      };
      authService.getUserProfile.mockResolvedValue(mockUser);

      // Act
      await authController.getMe(req, res);

      // Assert
      expect(authService.getUserProfile).toHaveBeenCalledWith(req.userId);
      expect(res.json).toHaveBeenCalledWith({
        user: mockUser
      });
    });

    // === Casos de error ===
    it('should handle user not found', async () => {
      // Arrange
      req.userId = 'nonexistent';
      authService.getUserProfile.mockRejectedValue({
        statusCode: 404,
        message: 'User not found'
      });

      // Act
      await authController.getMe(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'User not found'
      });
    });

    it('should handle service error', async () => {
      // Arrange
      req.userId = 'user123';
      authService.getUserProfile.mockRejectedValue(new Error('Database error'));

      // Act
      await authController.getMe(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
