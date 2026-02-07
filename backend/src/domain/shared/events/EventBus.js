/**
 * In-memory Event Bus for Domain Events.
 *
 * In production, this should be replaced with Redis Pub/Sub or a message queue
 * for distributed event handling across multiple instances.
 *
 * Usage:
 *   eventBus.subscribe('BlogPublished', async (event) => { ... });
 *   await eventBus.publish(new BlogPublished(...));
 */
class EventBus {
  constructor() {
    this.handlers = new Map(); // eventName -> [handler1, handler2, ...]
  }

  /**
   * Subscribe to a domain event
   * @param {string} eventName - Name of the event class (e.g., 'BlogPublished')
   * @param {Function} handler - Async function to handle the event
   */
  subscribe(eventName, handler) {
    if (!this.handlers.has(eventName)) {
      this.handlers.set(eventName, []);
    }
    this.handlers.get(eventName).push(handler);
  }

  /**
   * Publish a domain event to all subscribed handlers
   * @param {DomainEvent} event - The domain event instance
   */
  async publish(event) {
    const eventName = event.eventName || event.constructor.name;
    const handlers = this.handlers.get(eventName) || [];

    // Execute all handlers in parallel
    // In production, consider using a queue for reliability
    const promises = handlers.map(async (handler) => {
      try {
        await handler(event);
      } catch (error) {
        // Log error but don't fail the entire publish operation
        console.error(`Error handling event ${eventName}:`, error);
      }
    });

    await Promise.all(promises);
  }

  /**
   * Unsubscribe a specific handler from an event
   * @param {string} eventName - Name of the event
   * @param {Function} handler - The handler to remove
   */
  unsubscribe(eventName, handler) {
    const handlers = this.handlers.get(eventName) || [];
    const index = handlers.indexOf(handler);
    if (index > -1) {
      handlers.splice(index, 1);
    }
  }

  /**
   * Clear all handlers (useful for testing)
   */
  clear() {
    this.handlers.clear();
  }

  /**
   * Get count of handlers for an event (useful for debugging)
   */
  getHandlerCount(eventName) {
    return (this.handlers.get(eventName) || []).length;
  }
}

module.exports = EventBus;
