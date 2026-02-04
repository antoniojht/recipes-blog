const authService = require('../services/auth.service');

exports.register = async (req, res) => {
  try {
    const { email, username, password } = req.body;

    const result = await authService.register(email, username, password);

    res.status(201).json({
      message: 'Registration successful',
      user: result.user,
      ...result.tokens,
    });
  } catch (error) {
    console.error('Register error:', error);
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ 
      message: error.message || 'Error creating account' 
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await authService.login(email, password);

    res.json({
      message: 'Login successful',
      user: result.user,
      ...result.tokens,
    });
  } catch (error) {
    console.error('Login error:', error);
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ 
      message: error.message || 'Error logging in' 
    });
  }
};

exports.logout = async (req, res) => {
  try {
    if (req.userId) {
      await authService.logout(req.userId);
    }
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Error logging out' });
  }
};

exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      res.status(400).json({ message: 'Refresh token required' });
      return;
    }

    const tokens = await authService.refreshAccessToken(token);

    res.json({
      message: 'Token refreshed',
      ...tokens,
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    const statusCode = error.statusCode || 401;
    res.status(statusCode).json({ 
      message: error.message || 'Invalid or expired refresh token' 
    });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await authService.getUserProfile(req.userId);

    res.json({ user });
  } catch (error) {
    console.error('Get me error:', error);
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ 
      message: error.message || 'Error fetching user data' 
    });
  }
};
