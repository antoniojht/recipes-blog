const container = require('../di/container');

/**
 * Container Middleware
 * 
 * Injects a scoped container into the request for dependency injection.
 * Each HTTP request gets its own scoped container with scoped use cases.
 */
const containerMiddleware = (req, res, next) => {
  // Create a scoped container for this request
  req.container = container.createScope();
  next();
};

module.exports = { containerMiddleware };
