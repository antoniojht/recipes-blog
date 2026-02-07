const DomainEvent = require('../../shared/events/DomainEvent');

/**
 * Event published when a user follows another user
 */
class UserFollowed extends DomainEvent {
  constructor(followerId, followedId) {
    super();
    this.followerId = followerId;
    this.followedId = followedId;
  }

  getPayload() {
    return {
      followerId: this.followerId,
      followedId: this.followedId,
    };
  }
}

module.exports = UserFollowed;
