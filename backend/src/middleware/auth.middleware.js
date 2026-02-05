const { verifyAccessToken } = require('../utils/jwt');
const { User } = require('../models/User');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Access token required' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    const user = await User.findById(decoded.userId)
      .select('username email role profile stats status');

    if (!user) {
      res.status(401).json({ message: 'User not found' });
      return;
    }

    if (user.status !== 'active') {
      res.status(403).json({ message: 'Account is not active' });
      return;
    }

    req.user = user;
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.userId)
        .select('username email role profile stats status');

      if (user && user.status === 'active') {
        req.user = user;
        req.userId = decoded.userId;
      }
    }
    next();
  } catch {
    next();
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ message: 'Admin access required' });
    return;
  }
  next();
};

exports.authenticate = authenticate;
exports.optionalAuth = optionalAuth;
exports.requireAdmin = requireAdmin;
