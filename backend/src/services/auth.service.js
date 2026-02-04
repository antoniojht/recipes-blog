/**
 * Authentication Service
 * Handles authentication business logic
 * Follows Single Responsibility Principle (SRP)
 */

const userRepository = require('../repositories/user.repository');
const { generateTokens, verifyRefreshToken } = require('../utils/jwt');

class AuthService {
  /**
   * Register a new user
   */
  async register(email, username, password) {
    // Check if user exists
    const existingUser = await userRepository.findByEmailOrUsername(email, username);

    if (existingUser) {
      const field = existingUser.email === email ? 'email' : 'username';
      throw {
        statusCode: 400,
        message: `This ${field} is already registered`,
      };
    }

    // Create user
    const user = await userRepository.create({
      email,
      username,
      password,
    });

    // Generate tokens
    const tokens = generateTokens(user._id.toString(), user.role);

    // Save refresh token
    await userRepository.updateRefreshToken(user._id, tokens.refreshToken);

    return {
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        role: user.role,
        profile: user.profile,
      },
      tokens,
    };
  }

  /**
   * Login user
   */
  async login(email, password) {
    // Find user with password
    const user = await userRepository.findByEmailWithPassword(email);

    if (!user) {
      throw {
        statusCode: 401,
        message: 'Invalid email or password',
      };
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      throw {
        statusCode: 401,
        message: 'Invalid email or password',
      };
    }

    // Check status
    if (user.status !== 'active') {
      throw {
        statusCode: 403,
        message: 'Your account has been suspended',
      };
    }

    // Generate tokens
    const tokens = generateTokens(user._id.toString(), user.role);

    // Save refresh token
    await userRepository.updateRefreshToken(user._id, tokens.refreshToken);

    return {
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        role: user.role,
        profile: user.profile,
        stats: user.stats,
      },
      tokens,
    };
  }

  /**
   * Logout user
   */
  async logout(userId) {
    await userRepository.updateById(userId, { refreshToken: null });
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken) {
    // Verify token
    const decoded = verifyRefreshToken(refreshToken);

    // Find user with matching refresh token
    const user = await userRepository.findByIdWithRefreshToken(decoded.userId);

    if (!user || user.refreshToken !== refreshToken) {
      throw {
        statusCode: 401,
        message: 'Invalid refresh token',
      };
    }

    if (user.status !== 'active') {
      throw {
        statusCode: 403,
        message: 'Account is not active',
      };
    }

    // Generate new tokens
    const tokens = generateTokens(user._id.toString(), user.role);

    // Update refresh token
    await userRepository.updateRefreshToken(user._id, tokens.refreshToken);

    return tokens;
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId) {
    const user = await userRepository.findById(userId);

    if (!user) {
      throw {
        statusCode: 404,
        message: 'User not found',
      };
    }

    return {
      id: user._id,
      email: user.email,
      username: user.username,
      role: user.role,
      profile: user.profile,
      stats: user.stats,
      status: user.status,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    };
  }
}

module.exports = new AuthService();
