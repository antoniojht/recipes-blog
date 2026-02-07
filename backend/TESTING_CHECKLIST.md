# Testing Checklist - Hexagonal Architecture Migration

## Manual Testing Checklist

### Authentication & User Management
- [ ] POST /api/auth/register - Create new user
- [ ] POST /api/auth/login - Login with credentials
- [ ] POST /api/auth/refresh - Refresh access token
- [ ] GET /api/auth/me - Get current user
- [ ] PUT /api/users/profile - Update profile
- [ ] PUT /api/auth/change-password - Change password

### Blog Management  
- [ ] POST /api/blogs - Create blog
- [ ] PUT /api/blogs/:id - Update blog
- [ ] GET /api/blogs - List blogs with filters
- [ ] GET /api/blogs/:slug - Get single blog
- [ ] DELETE /api/blogs/:id - Delete blog

### Engagement
- [ ] POST /api/blogs/:id/like - Like/unlike blog
- [ ] POST /api/blogs/:id/favorite - Favorite/unfavorite blog
- [ ] POST /api/users/:id/follow - Follow user
- [ ] DELETE /api/users/:id/follow - Unfollow user

### Notifications
- [ ] GET /api/notifications - Get notifications
- [ ] PUT /api/notifications/:id/read - Mark as read
- [ ] PUT /api/notifications/read-all - Mark all as read
- [ ] GET /api/notifications/unread-count - Get count

### Admin & Moderation
- [ ] POST /api/admin/blogs/:id/approve - Approve blog
- [ ] POST /api/admin/blogs/:id/reject - Reject blog
- [ ] PUT /api/admin/users/:id/status - Ban/suspend user

### Event-Driven Behavior
- [ ] Like blog → Notification created for author
- [ ] Favorite blog → Notification created for author
- [ ] Follow user → Notification created for followed user
- [ ] Approve blog → Notification sent to author
- [ ] Reject blog → Notification with reason sent to author

### Error Handling
- [ ] Validation errors return 400
- [ ] Authorization errors return 403
- [ ] Not found errors return 404
- [ ] Business rule violations return 400

## Performance Testing
- [ ] Measure response times (should be ±5% of baseline)
- [ ] Test with 100 concurrent users
- [ ] Verify events don't block HTTP responses

## Smoke Tests
- [ ] Backend starts without errors
- [ ] Frontend connects and works
- [ ] All pages load correctly

## Pass Criteria
- [ ] All refactored endpoints work as before
- [ ] Event-driven notifications working
- [ ] No breaking changes for frontend
- [ ] Performance within ±5%
