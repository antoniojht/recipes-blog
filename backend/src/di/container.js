const { createContainer, asClass, asValue, InjectionMode } = require('awilix');
const EventBus = require('../domain/shared/events/EventBus');
const MongoTransactionManager = require('../infrastructure/persistence/transactions/MongoTransactionManager');

/**
 * Dependency Injection Container using Awilix.
 *
 * Lifecycle scopes:
 * - SINGLETON: One instance shared across the entire application
 * - SCOPED: New instance per HTTP request (when using asScoped middleware)
 * - TRANSIENT: New instance every time it's resolved
 *
 * Usage:
 *   const container = require('./di/container');
 *   const useCase = container.resolve('createBlogUseCase');
 */

// Create container with constructor injection
const container = createContainer({
  injectionMode: InjectionMode.CLASSIC,
});

/**
 * Register core infrastructure services (Singletons)
 */
function registerInfrastructure() {
  container.register({
    // Event Bus - single instance for the entire application
    eventBus: asClass(EventBus).singleton(),

    // Transaction Manager
    transactionManager: asClass(MongoTransactionManager).singleton(),
  });
}

/**
 * Register repositories (Singletons)
 * Repositories will be added as we migrate each context
 */
function registerRepositories() {
  const MongoBlogRepository = require('../infrastructure/persistence/mongoose/repositories/MongoBlogRepository');
  const MongoUserRepository = require('../infrastructure/persistence/mongoose/repositories/MongoUserRepository');
  const MongoNotificationRepository = require('../infrastructure/persistence/mongoose/repositories/MongoNotificationRepository');
  const MongoEngagementRepository = require('../infrastructure/persistence/mongoose/repositories/MongoEngagementRepository');
  const MongoFollowRepository = require('../infrastructure/persistence/mongoose/repositories/MongoFollowRepository');
  const MongoCommentRepository = require('../infrastructure/persistence/mongo/MongoCommentRepository');

  container.register({
    blogRepository: asClass(MongoBlogRepository).singleton(),
    userRepository: asClass(MongoUserRepository).singleton(),
    notificationRepository: asClass(MongoNotificationRepository).singleton(),
    engagementRepository: asClass(MongoEngagementRepository).singleton(),
    followRepository: asClass(MongoFollowRepository).singleton(),
    commentRepository: asClass(MongoCommentRepository).singleton(),
  });
}

/**
 * Register use cases (Scoped per request)
 * Use cases will be added as we migrate each context
 */
function registerUseCases() {
  // Blog Use Cases
  const CreateBlogUseCase = require('../application/blog/use-cases/CreateBlog.usecase');
  const GetBlogBySlugUseCase = require('../application/blog/use-cases/GetBlogBySlug.usecase');
  const GetBlogsListUseCase = require('../application/blog/use-cases/GetBlogsList.usecase');
  const UpdateBlogUseCase = require('../application/blog/use-cases/UpdateBlog.usecase');
  const DeleteBlogUseCase = require('../application/blog/use-cases/DeleteBlog.usecase');
  const ToggleBlogLikeUseCase = require('../application/blog/use-cases/ToggleBlogLike.usecase');
  const ToggleBlogFavoriteUseCase = require('../application/blog/use-cases/ToggleBlogFavorite.usecase');
  const GetFavoritesUseCase = require('../application/blog/use-cases/GetFavorites.usecase');
  const IncrementViewsUseCase = require('../application/blog/use-cases/IncrementViews.usecase');
  const GetFeedUseCase = require('../application/blog/use-cases/GetFeed.usecase');

  // User Use Cases
  const RegisterUserUseCase = require('../application/user/use-cases/RegisterUser.usecase');
  const LoginUserUseCase = require('../application/user/use-cases/LoginUser.usecase');
  const RefreshTokenUseCase = require('../application/user/use-cases/RefreshToken.usecase');
  const LogoutUserUseCase = require('../application/user/use-cases/LogoutUser.usecase');
  const UpdateProfileUseCase = require('../application/user/use-cases/UpdateProfile.usecase');
  const ChangePasswordUseCase = require('../application/user/use-cases/ChangePassword.usecase');
  const GetUserProfileUseCase = require('../application/user/use-cases/GetUserProfile.usecase');
  const GetCurrentUserUseCase = require('../application/user/use-cases/GetCurrentUser.usecase');
  const FollowUserUseCase = require('../application/user/use-cases/FollowUser.usecase');
  const UnfollowUserUseCase = require('../application/user/use-cases/UnfollowUser.usecase');
  const GetFollowersUseCase = require('../application/user/use-cases/GetFollowers.usecase');
  const GetFollowingUseCase = require('../application/user/use-cases/GetFollowing.usecase');
  const ForgotPasswordUseCase = require('../application/user/use-cases/ForgotPassword.usecase');
  const ResetPasswordUseCase = require('../application/user/use-cases/ResetPassword.usecase');

  // Notification Use Cases
  const CreateNotificationUseCase = require('../application/notification/use-cases/CreateNotification.usecase');
  const GetNotificationsUseCase = require('../application/notification/use-cases/GetNotifications.usecase');
  const MarkAsReadUseCase = require('../application/notification/use-cases/MarkAsRead.usecase');
  const MarkAllAsReadUseCase = require('../application/notification/use-cases/MarkAllAsRead.usecase');
  const GetUnreadCountUseCase = require('../application/notification/use-cases/GetUnreadCount.usecase');
  const DeleteNotificationUseCase = require('../application/notification/use-cases/DeleteNotification.usecase');
  const NotifyBlogCommentUseCase = require('../application/notification/use-cases/NotifyBlogCommentUseCase');
  const NotifyCommentReplyUseCase = require('../application/notification/use-cases/NotifyCommentReplyUseCase');
  const NotifyBlogApprovedUseCase = require('../application/notification/use-cases/NotifyBlogApprovedUseCase');
  const NotifyBlogRejectedUseCase = require('../application/notification/use-cases/NotifyBlogRejectedUseCase');
  const NotifyFollowersNewBlogUseCase = require('../application/notification/use-cases/NotifyFollowersNewBlogUseCase');

  // Comment Use Cases
  const GetCommentsUseCase = require('../application/comment/use-cases/GetCommentsUseCase');
  const GetRepliesUseCase = require('../application/comment/use-cases/GetRepliesUseCase');
  const CreateCommentUseCase = require('../application/comment/use-cases/CreateCommentUseCase');
  const ReplyToCommentUseCase = require('../application/comment/use-cases/ReplyToCommentUseCase');
  const DeleteCommentUseCase = require('../application/comment/use-cases/DeleteCommentUseCase');
  const ToggleCommentLikeUseCase = require('../application/comment/use-cases/ToggleCommentLikeUseCase');

  // Admin Use Cases
  const ApproveBlogUseCase = require('../application/admin/use-cases/ApproveBlog.usecase');
  const RejectBlogUseCase = require('../application/admin/use-cases/RejectBlog.usecase');
  const BanUserUseCase = require('../application/admin/use-cases/BanUser.usecase');

  container.register({
    // Blog Use Cases
    createBlogUseCase: asClass(CreateBlogUseCase).scoped(),
    getBlogBySlugUseCase: asClass(GetBlogBySlugUseCase).scoped(),
    getBlogsListUseCase: asClass(GetBlogsListUseCase).scoped(),
    updateBlogUseCase: asClass(UpdateBlogUseCase).scoped(),
    deleteBlogUseCase: asClass(DeleteBlogUseCase).scoped(),
    toggleBlogLikeUseCase: asClass(ToggleBlogLikeUseCase).scoped(),
    toggleBlogFavoriteUseCase: asClass(ToggleBlogFavoriteUseCase).scoped(),
    getFavoritesUseCase: asClass(GetFavoritesUseCase).scoped(),
    incrementViewsUseCase: asClass(IncrementViewsUseCase).scoped(),
    getFeedUseCase: asClass(GetFeedUseCase).scoped(),

    // User Use Cases
    registerUserUseCase: asClass(RegisterUserUseCase).scoped(),
    loginUserUseCase: asClass(LoginUserUseCase).scoped(),
    refreshTokenUseCase: asClass(RefreshTokenUseCase).scoped(),
    logoutUserUseCase: asClass(LogoutUserUseCase).scoped(),
    updateProfileUseCase: asClass(UpdateProfileUseCase).scoped(),
    changePasswordUseCase: asClass(ChangePasswordUseCase).scoped(),
    getUserProfileUseCase: asClass(GetUserProfileUseCase).scoped(),
    getCurrentUserUseCase: asClass(GetCurrentUserUseCase).scoped(),
    followUserUseCase: asClass(FollowUserUseCase).scoped(),
    unfollowUserUseCase: asClass(UnfollowUserUseCase).scoped(),
    getFollowersUseCase: asClass(GetFollowersUseCase).scoped(),
    getFollowingUseCase: asClass(GetFollowingUseCase).scoped(),
    forgotPasswordUseCase: asClass(ForgotPasswordUseCase).scoped(),
    resetPasswordUseCase: asClass(ResetPasswordUseCase).scoped(),

    // Notification Use Cases
    createNotificationUseCase: asClass(CreateNotificationUseCase).scoped(),
    getNotificationsUseCase: asClass(GetNotificationsUseCase).scoped(),
    markAsReadUseCase: asClass(MarkAsReadUseCase).scoped(),
    markAllAsReadUseCase: asClass(MarkAllAsReadUseCase).scoped(),
    getUnreadCountUseCase: asClass(GetUnreadCountUseCase).scoped(),
    deleteNotificationUseCase: asClass(DeleteNotificationUseCase).scoped(),
    notifyBlogCommentUseCase: asClass(NotifyBlogCommentUseCase).scoped(),
    notifyCommentReplyUseCase: asClass(NotifyCommentReplyUseCase).scoped(),
    notifyBlogApprovedUseCase: asClass(NotifyBlogApprovedUseCase).scoped(),
    notifyBlogRejectedUseCase: asClass(NotifyBlogRejectedUseCase).scoped(),
    notifyFollowersNewBlogUseCase: asClass(NotifyFollowersNewBlogUseCase).scoped(),

    // Comment Use Cases
    getCommentsUseCase: asClass(GetCommentsUseCase).scoped(),
    getRepliesUseCase: asClass(GetRepliesUseCase).scoped(),
    createCommentUseCase: asClass(CreateCommentUseCase).scoped(),
    replyToCommentUseCase: asClass(ReplyToCommentUseCase).scoped(),
    deleteCommentUseCase: asClass(DeleteCommentUseCase).scoped(),
    toggleCommentLikeUseCase: asClass(ToggleCommentLikeUseCase).scoped(),

    // Admin Use Cases
    approveBlogUseCase: asClass(ApproveBlogUseCase).scoped(),
    rejectBlogUseCase: asClass(RejectBlogUseCase).scoped(),
    banUserUseCase: asClass(BanUserUseCase).scoped(),
  });
}

/**
 * Register event handlers
 * Event handlers subscribe to domain events
 */
function registerEventHandlers() {
  const NotificationEventHandlers = require('../domain/notification/event-handlers/NotificationEventHandlers');
  const BlogApprovedEventHandler = require('../application/shared/event-handlers/BlogApprovedEventHandler');
  const BlogRejectedEventHandler = require('../application/shared/event-handlers/BlogRejectedEventHandler');
  const BlogPublishedEventHandler = require('../application/shared/event-handlers/BlogPublishedEventHandler');

  container.register({
    notificationEventHandlers: asClass(NotificationEventHandlers).singleton(),
    blogApprovedEventHandler: asClass(BlogApprovedEventHandler).singleton(),
    blogRejectedEventHandler: asClass(BlogRejectedEventHandler).singleton(),
    blogPublishedEventHandler: asClass(BlogPublishedEventHandler).singleton(),
  });

  // Subscribe event handlers to events
  const eventBus = container.resolve('eventBus');
  const blogApprovedHandler = container.resolve('blogApprovedEventHandler');
  const blogRejectedHandler = container.resolve('blogRejectedEventHandler');
  const blogPublishedHandler = container.resolve('blogPublishedEventHandler');

  eventBus.subscribe('BlogApproved', (event) => blogApprovedHandler.handle(event));
  eventBus.subscribe('BlogRejected', (event) => blogRejectedHandler.handle(event));
  eventBus.subscribe('BlogPublished', (event) => blogPublishedHandler.handle(event));
}

/**
 * Initialize the container with all registrations
 */
function initializeContainer() {
  registerInfrastructure();
  registerRepositories();
  registerUseCases();
  registerEventHandlers();

  return container;
}

// Initialize on module load
initializeContainer();

module.exports = container;
