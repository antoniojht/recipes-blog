const DomainEvent = require('../../shared/events/DomainEvent');

/**
 * Event published when a user unfollows another user
 */
class UserUnfollowed extends DomainEvent {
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

module.exports = UserUnfollowed;
