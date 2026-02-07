const DomainEvent = require('../../shared/events/DomainEvent');

/**
 * Event published when a user updates their profile
 */
class UserProfileUpdated extends DomainEvent {
  constructor(userId, updatedFields) {
    super();
    this.userId = userId;
    this.updatedFields = updatedFields; // Array of field names that changed
  }

  getPayload() {
    return {
      userId: this.userId,
      updatedFields: this.updatedFields,
    };
  }
}

module.exports = UserProfileUpdated;
