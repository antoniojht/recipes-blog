/**
 * Auth Controller (Hexagonal Architecture)
 *
 * Thin HTTP adapter for authentication operations.
 * Delegates to use cases from DI container.
 */

const { config } = require('../config');

const cookieOptions = {
  httpOnly: true,
  secure: config.nodeEnv === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
};

/**
 * Register new user
 * POST /api/auth/register
 */
exports.register = async (req, res, next) => {
  try {
    const registerUserUseCase = req.container.resolve('registerUserUseCase');

    const result = await registerUserUseCase.execute({
      email: req.body.email,
      username: req.body.username,
      password: req.body.password,
    });

    // Set HttpOnly cookie for refresh token
    res.cookie('refreshToken', result.refreshToken, cookieOptions);

    res.status(201).json({
      message: 'Registration successful',
      user: result.user,
      accessToken: result.accessToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    const loginUserUseCase = req.container.resolve('loginUserUseCase');

    const result = await loginUserUseCase.execute({
      email: req.body.email,
      password: req.body.password,
    });

    // Set HttpOnly cookie for refresh token
    res.cookie('refreshToken', result.refreshToken, cookieOptions);

    res.json({
      message: 'Login successful',
      user: result.user,
      accessToken: result.accessToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Logout user
 * POST /api/auth/logout
 */
exports.logout = async (req, res, next) => {
  try {
    if (req.userId) {
      const logoutUserUseCase = req.container.resolve('logoutUserUseCase');
      await logoutUserUseCase.execute({ userId: req.userId });
    }

    // Clear refresh token cookie
    res.clearCookie('refreshToken', { ...cookieOptions, maxAge: 0 });

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh access token
 * POST /api/auth/refresh
 */
exports.refreshToken = async (req, res, next) => {
  try {
    // Accept refresh token from HttpOnly cookie first, fall back to body for migration
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!token) {
      return res.status(400).json({ message: 'Refresh token required' });
    }

    const refreshTokenUseCase = req.container.resolve('refreshTokenUseCase');

    const result = await refreshTokenUseCase.execute({
      refreshToken: token,
    });

    // Set new HttpOnly cookie for refresh token
    res.cookie('refreshToken', result.refreshToken, cookieOptions);

    res.json({
      message: 'Token refreshed',
      accessToken: result.accessToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * GET /api/auth/me
 */
exports.getMe = async (req, res, next) => {
  try {
    const getCurrentUserUseCase = req.container.resolve('getCurrentUserUseCase');

    const user = await getCurrentUserUseCase.execute({
      userId: req.userId,
    });

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

/**
 * Forgot password - Request password reset
 * POST /api/auth/forgot-password
 */
exports.forgotPassword = async (req, res, next) => {
  try {
    const forgotPasswordUseCase = req.container.resolve('forgotPasswordUseCase');

    const result = await forgotPasswordUseCase.execute({
      email: req.body.email,
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Reset password - Set new password with token
 * POST /api/auth/reset-password
 */
exports.resetPassword = async (req, res, next) => {
  try {
    const resetPasswordUseCase = req.container.resolve('resetPasswordUseCase');

    const result = await resetPasswordUseCase.execute({
      token: req.body.token,
      newPassword: req.body.newPassword,
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};
