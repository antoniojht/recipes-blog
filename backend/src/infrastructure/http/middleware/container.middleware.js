const container = require('../../../di/container');

/**
 * Container Middleware
 *
 * Injects the DI container into the request object.
 * Controllers can then resolve use cases via req.container.resolve().
 *
 * Usage in controller:
 *   const createBlogUseCase = req.container.resolve('createBlogUseCase');
 *   const result = await createBlogUseCase.execute({ ... });
 */
const containerMiddleware = (req, res, next) => {
  // Create a scoped container for this request
  req.container = container.createScope();
  next();
};

module.exports = containerMiddleware;
