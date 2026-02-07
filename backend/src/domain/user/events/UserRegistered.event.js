const DomainEvent = require('../../shared/events/DomainEvent');

/**
 * Event published when a new user registers
 */
class UserRegistered extends DomainEvent {
  constructor(userId, username, email) {
    super();
    this.userId = userId;
    this.username = username;
    this.email = email;
  }

  getPayload() {
    return {
      userId: this.userId,
      username: this.username,
      email: this.email,
    };
  }
}

module.exports = UserRegistered;
