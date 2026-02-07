/**
 * Base class for all domain events.
 * Domain events represent something that has happened in the domain.
 */
class DomainEvent {
  constructor() {
    this.occurredAt = new Date();
    this.eventId = this.generateEventId();
    this.eventName = this.constructor.name;
  }

  generateEventId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  toJSON() {
    return {
      eventId: this.eventId,
      eventName: this.eventName,
      occurredAt: this.occurredAt,
      ...this.getPayload(),
    };
  }

  /**
   * Override in subclasses to provide event-specific data
   */
  getPayload() {
    return {};
  }
}

module.exports = DomainEvent;
