const { verifyAccessToken } = require('../utils/jwt');
const { User } = require('../models/User');

// In-memory cache for validated tokens (with 5 min TTL)
const tokenCache = new Map();
const TOKEN_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Clean expired tokens every minute
setInterval(() => {
  const now = Date.now();
  for (const [token, data] of tokenCache.entries()) {
    if (now > data.expiresAt) {
      tokenCache.delete(token);
    }
  }
}, 60 * 1000);

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Access token required' });
      return;
    }

    const token = authHeader.split(' ')[1];
    
    // Check cache first
    const cached = tokenCache.get(token);
    if (cached && Date.now() < cached.expiresAt) {
      req.user = cached.user;
      req.userId = cached.userId;
      next();
      return;
    }

    // Verify token if not in cache
    const decoded = verifyAccessToken(token);

    const user = await User.findById(decoded.userId).lean(); // Use lean() for better performance

    if (!user) {
      res.status(401).json({ message: 'User not found' });
      return;
    }

    if (user.status !== 'active') {
      res.status(403).json({ message: 'Account is not active' });
      return;
    }

    // Cache the validated token
    tokenCache.set(token, {
      user,
      userId: decoded.userId,
      expiresAt: Date.now() + TOKEN_CACHE_TTL,
    });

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
      
      // Check cache first
      const cached = tokenCache.get(token);
      if (cached && Date.now() < cached.expiresAt) {
        req.user = cached.user;
        req.userId = cached.userId;
        next();
        return;
      }

      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.userId).lean();

      if (user && user.status === 'active') {
        // Cache the validated token
        tokenCache.set(token, {
          user,
          userId: decoded.userId,
          expiresAt: Date.now() + TOKEN_CACHE_TTL,
        });
        
        req.user = user;
        req.userId = decoded.userId;
      }
    }
    next();
  } catch {
    // Token invalid, continue without user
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
