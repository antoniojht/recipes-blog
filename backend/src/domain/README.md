# Domain Layer Architecture Documentation

## Overview

This backend follows **Hexagonal Architecture** combined with **Domain-Driven Design** (DDD).

## Architecture Layers

1. **Domain Layer** (Core) - Business logic, zero dependencies
2. **Application Layer** - Use cases, orchestration
3. **Infrastructure Layer** - MongoDB, HTTP, External services

## Bounded Contexts

### 1. Blog Context (`domain/blog/`)
- **Aggregate:** Blog
- **Value Objects:** BlogStatus, Slug, Difficulty, Ingredient
- **Events:** BlogPublished, BlogApproved, BlogRejected
- **Rules:** Status transitions, admin-only approval

### 2. User Context (`domain/user/`)
- **Aggregate:** User
- **Value Objects:** Email, Username, Password, UserRole, UserStatus
- **Events:** UserRegistered, UserFollowed
- **Rules:** Unique email/username, password hashing, no self-follow

### 3. Engagement Context (`domain/engagement/`)
- **Aggregates:** Like, Favorite
- **Events:** BlogLiked, BlogUnliked, BlogFavorited, BlogUnfavorited
- **Rules:** One like/favorite per user per target

### 4. Notification Context (`domain/notification/`)
- **Aggregate:** Notification
- **Value Objects:** NotificationType
- **Rules:** Cannot notify self
- **Event Handlers:** Subscribes to all other context events

### 5. Moderation Context (`domain/moderation/`)
- **Aggregate:** Report
- **Value Objects:** ReportReason, ReportStatus
- **Rules:** Cannot report self, cannot modify closed reports

## Event-Driven Architecture

**Event Flow Example:**
```
User likes blog
  → ToggleBlogLikeUseCase.execute()
  → eventBus.publish(BlogLiked)
  → NotificationEventHandlers.onBlogLiked()
  → Notification created
```

**EventBus:** In-memory pub/sub (will migrate to Redis)
**Event Handlers:** Registered in `di/bindings.js`

## Dependency Injection (Awilix)

- **Singleton:** Infrastructure (Repositories, EventBus)
- **Scoped:** Use Cases (per HTTP request)
- **Container:** Each request gets `req.container`

## Error Hierarchy

**Domain Errors → HTTP Status:**
- ValidationError → 400
- AuthorizationError → 403
- NotFoundError → 404
- BusinessRuleViolation → 400

## SOLID Principles

- **S:** Single Responsibility per class
- **O:** Open/Closed via events
- **L:** Repository interfaces substitutable
- **I:** Specific repository methods
- **D:** Domain independent of infrastructure

## Repository Pattern

**Ports (Interfaces):** `domain/{context}/repositories/I{Entity}Repository.js`
**Adapters (Implementations):** `infrastructure/persistence/mongoose/repositories/Mongo{Entity}Repository.js`

**Responsibilities:**
- Map Domain ↔ Mongoose
- Handle constraints (unique slug)
- Atomic operations ($inc)
- Transaction support

## Use Case Pattern

All use cases extend `IUseCase`:

```javascript
class CreateBlogUseCase extends IUseCase {
  async execute(input) {
    // 1. Validate
    // 2. Call domain methods
    // 3. Save to repository
    // 4. Publish events
    // 5. Return DTO
  }
}
```

## Testing Strategy

1. **Unit Tests:** Test aggregates (business rules)
2. **Integration Tests:** Test use cases (orchestration)
3. **E2E Tests:** Test HTTP endpoints (full flow)

## Migration Status

- **Progress:** ~85% complete
- **Phases Complete:** 6/7
- **Backward Compatible:** 100% (no frontend changes needed)

## Key Files

- `domain/shared/events/EventBus.js` - Event system
- `domain/shared/errors/` - Error hierarchy
- `di/container.js` - Dependency injection setup
- `di/bindings.js` - Event handler registration
- `infrastructure/http/middleware/errorHandler.middleware.js` - Error mapping

---

**Last Updated:** 2026-02-05
**Architecture Version:** 1.0
