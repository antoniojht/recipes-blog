const authService = require('../services/auth.service');
const { config } = require('../config');

const cookieOptions = {
  httpOnly: true,
  secure: config.nodeEnv === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
};

exports.register = async (req, res) => {
  try {
    const { email, username, password } = req.body;

    const result = await authService.register(email, username, password);

    res.cookie('refreshToken', result.tokens.refreshToken, cookieOptions);

    res.status(201).json({
      message: 'Registration successful',
      user: result.user,
      accessToken: result.tokens.accessToken,
    });
  } catch (error) {
    console.error('Register error:', error);
    const statusCode = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Error creating account';
    res.status(statusCode).json({ message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await authService.login(email, password);

    res.cookie('refreshToken', result.tokens.refreshToken, cookieOptions);

    res.json({
      message: 'Login successful',
      user: result.user,
      accessToken: result.tokens.accessToken,
    });
  } catch (error) {
    console.error('Login error:', error);
    const statusCode = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Error logging in';
    res.status(statusCode).json({ message });
  }
};

exports.logout = async (req, res) => {
  try {
    if (req.userId) {
      await authService.logout(req.userId);
    }
    res.clearCookie('refreshToken', { ...cookieOptions, maxAge: 0 });
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Error logging out' });
  }
};

exports.refreshToken = async (req, res) => {
  try {
    // Accept refresh token from HttpOnly cookie first, fall back to body for migration
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!token) {
      res.status(400).json({ message: 'Refresh token required' });
      return;
    }

    const tokens = await authService.refreshAccessToken(token);

    res.cookie('refreshToken', tokens.refreshToken, cookieOptions);

    res.json({
      message: 'Token refreshed',
      accessToken: tokens.accessToken,
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    const statusCode = error.statusCode || 401;
    const message = error.statusCode ? error.message : 'Invalid or expired refresh token';
    res.status(statusCode).json({ message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await authService.getUserProfile(req.userId);

    res.json({ user });
  } catch (error) {
    console.error('Get me error:', error);
    const statusCode = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Error fetching user data';
    res.status(statusCode).json({ message });
  }
};
