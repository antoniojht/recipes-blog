/**
 * Event Handler Bindings
 *
 * This file sets up subscriptions between domain events and their handlers.
 * It's called during application startup to wire the event bus.
 *
 * Usage (in app.js after container initialization):
 *   const { setupEventHandlers } = require('./di/bindings');
 *   setupEventHandlers();
 */

function setupEventHandlers() {
  const container = require('./container');
  const eventBus = container.resolve('eventBus');
  const notificationHandlers = container.resolve('notificationEventHandlers');

  // Subscribe notification handlers to domain events
  eventBus.subscribe('BlogLiked', notificationHandlers.onBlogLiked);
  eventBus.subscribe('BlogFavorited', notificationHandlers.onBlogFavorited);
  eventBus.subscribe('UserFollowed', notificationHandlers.onUserFollowed);
  eventBus.subscribe('BlogPublished', notificationHandlers.onBlogPublished);
  eventBus.subscribe('BlogApproved', notificationHandlers.onBlogApproved);
  eventBus.subscribe('BlogRejected', notificationHandlers.onBlogRejected);

  console.log('✅ Event handlers registered successfully');
}

module.exports = {
  setupEventHandlers,
};
