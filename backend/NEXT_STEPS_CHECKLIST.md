# Next Steps Checklist - Continue Phase 2

**Current Status**: Phase 1 ✅ Complete | Phase 2 🚧 40% Complete

---

## 🎯 Immediate Tasks (Ordered by Priority)

### 1. ⏳ Create Blog Aggregate (HIGH PRIORITY)

**File**: `src/domain/blog/aggregates/Blog.aggregate.js`

**Required Methods**:
- [ ] `Blog.create(data)` - Factory method for new blogs
- [ ] `Blog.reconstitute(data)` - Rebuild from persistence
- [ ] `blog.updateContent(title, content, excerpt, category)` - Edit blog
- [ ] `blog.publish()` - Submit for review (draft → pending)
- [ ] `blog.approve(adminId)` - Admin approves (pending → published)
- [ ] `blog.reject(adminId, reason)` - Admin rejects (pending → rejected)
- [ ] `blog.canBeEditedBy(userId, role)` - Authorization check
- [ ] `blog.addComment(comment)` - Add comment entity
- [ ] `blog.setRecipe(recipe)` - Set recipe data
- [ ] `blog.toPlainObject()` - Serialize for persistence

**Business Rules to Enforce**:
- [ ] Only author can edit their own draft blogs
- [ ] Only admin can approve/reject pending blogs
- [ ] Cannot edit published blogs (must unpublish first)
- [ ] Slug must be unique (enforced at repository level)
- [ ] Title required, 10-200 characters
- [ ] Content required, minimum 100 characters
- [ ] Status transitions follow state machine rules

**Example Structure**:
```javascript
class Blog {
  constructor(id, authorId, title, slug, content, status, category, ...) {
    this.id = id;
    this.authorId = authorId;
    this.title = title;
    this.slug = slug; // Slug value object
    this.content = content;
    this.status = status; // BlogStatus value object
    this.category = category;
    this.recipe = recipe; // Recipe entity (optional)
    this.comments = []; // Comment entities
    this.likesCount = 0;
    this.viewsCount = 0;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  static create({ authorId, title, content, category, ... }) {
    // Factory method with validation
    // Returns new Blog instance
  }

  approve(adminId) {
    if (!this.status.isPending()) {
      throw new InvalidBlogStatusError(this.status, BlogStatus.published());
    }
    this.status = BlogStatus.published();
    this.updatedAt = new Date();
    // Return event to be published by use case
    return new BlogApproved(this.id, this.authorId, adminId);
  }
}
```

---

### 2. ⏳ Create Repository Interface (HIGH PRIORITY)

**File**: `src/domain/blog/repositories/IBlogRepository.js`

**Required Methods**:
- [ ] `async findById(id)` - Returns Blog aggregate or null
- [ ] `async findBySlug(slug)` - Returns Blog aggregate or null
- [ ] `async save(blog, session?)` - Persists Blog aggregate
- [ ] `async delete(id, session?)` - Soft delete or hard delete
- [ ] `async findMany(filters, options)` - Query blogs
- [ ] `async existsBySlug(slug)` - Check uniqueness
- [ ] `async incrementViews(id)` - Atomic counter increment
- [ ] `async incrementLikes(id)` - Atomic counter increment

**Example Interface**:
```javascript
class IBlogRepository {
  async findById(id) {
    throw new Error('findById() must be implemented');
  }

  async save(blog, session = null) {
    throw new Error('save() must be implemented');
  }

  // ... other methods
}

module.exports = IBlogRepository;
```

---

### 3. ⏳ Create Repository Implementation (HIGH PRIORITY)

**File**: `src/infrastructure/persistence/mongoose/repositories/MongoBlogRepository.js`

**Implementation Tasks**:
- [ ] Implement all IBlogRepository methods
- [ ] Map Mongoose documents → Blog aggregates
- [ ] Map Blog aggregates → Mongoose documents
- [ ] Handle session parameter for transactions
- [ ] Use existing Blog Mongoose model
- [ ] Handle not found cases (return null, not throw)

**Key Challenges**:
- [ ] Map Value Objects (BlogStatus, Slug, Difficulty) ↔ strings
- [ ] Map nested Recipe entity ↔ subdocument
- [ ] Map Comment entities ↔ Comment model (separate collection)
- [ ] Populate author and category references

**Example Mapper**:
```javascript
class MongoBlogRepository extends IBlogRepository {
  constructor(BlogModel, CommentModel) {
    super();
    this.BlogModel = BlogModel;
    this.CommentModel = CommentModel;
  }

  async findById(id) {
    const doc = await this.BlogModel.findById(id)
      .populate('author', 'username avatar')
      .populate('category', 'name slug');

    return doc ? this.toDomain(doc) : null;
  }

  async save(blog, session = null) {
    const plain = this.toMongose(blog);
    // Upsert logic
  }

  toDomain(doc) {
    // Mongoose → Domain Aggregate
    return Blog.reconstitute({
      id: doc._id.toString(),
      authorId: doc.author._id.toString(),
      title: doc.title,
      slug: Slug.fromString(doc.slug),
      status: BlogStatus.fromString(doc.status),
      // ... etc
    });
  }

  toMongoose(blog) {
    // Domain Aggregate → Mongoose
    return {
      _id: blog.id,
      author: blog.authorId,
      title: blog.title,
      slug: blog.slug.toString(),
      status: blog.status.toString(),
      // ... etc
    };
  }
}
```

---

### 4. ⏳ Create Use Cases (MEDIUM PRIORITY)

#### 4.1 CreateBlog Use Case
**File**: `src/application/blog/use-cases/CreateBlog.usecase.js`

**Flow**:
- [ ] Validate input DTO
- [ ] Generate unique slug from title
- [ ] Create Blog aggregate via `Blog.create()`
- [ ] Save via repository
- [ ] Return BlogResponseDto

**Code Structure**:
```javascript
class CreateBlogUseCase {
  constructor(blogRepository) {
    this.blogRepository = blogRepository;
  }

  async execute({ userId, title, content, category, recipe }) {
    // 1. Validate input
    // 2. Generate slug and ensure uniqueness
    // 3. Create aggregate
    const blog = Blog.create({
      authorId: userId,
      title,
      content,
      category,
      recipe,
    });

    // 4. Save
    await this.blogRepository.save(blog);

    // 5. Return DTO
    return BlogMapper.toDto(blog);
  }
}
```

#### 4.2 GetBlogBySlug Use Case
**File**: `src/application/blog/use-cases/GetBlogBySlug.usecase.js`

**Flow**:
- [ ] Find blog by slug
- [ ] Throw NotFoundError if not exists
- [ ] Increment views (async, fire and forget)
- [ ] Return BlogResponseDto

#### 4.3 UpdateBlog Use Case
**File**: `src/application/blog/use-cases/UpdateBlog.usecase.js`

**Flow**:
- [ ] Find blog by ID
- [ ] Check authorization (`blog.canBeEditedBy()`)
- [ ] Update via aggregate method
- [ ] Save
- [ ] Return DTO

#### 4.4 LikeBlog Use Case
**File**: `src/application/blog/use-cases/LikeBlog.usecase.js`

**Flow**:
- [ ] Find blog
- [ ] Toggle like in Like repository
- [ ] Publish BlogLiked event if liked
- [ ] Return { liked: boolean }

---

### 5. ⏳ Create DTOs and Mappers (MEDIUM PRIORITY)

#### DTOs
**Files**:
- [ ] `src/application/blog/dto/CreateBlogDto.js`
- [ ] `src/application/blog/dto/UpdateBlogDto.js`
- [ ] `src/application/blog/dto/BlogResponseDto.js`

**Example DTO**:
```javascript
class BlogResponseDto {
  constructor(blog) {
    this.id = blog.id;
    this.title = blog.title;
    this.slug = blog.slug.toString();
    this.excerpt = blog.excerpt;
    this.content = blog.content;
    this.status = blog.status.toString();
    this.author = blog.author; // Populated
    this.category = blog.category; // Populated
    this.likesCount = blog.likesCount;
    this.viewsCount = blog.viewsCount;
    this.createdAt = blog.createdAt;
    this.updatedAt = blog.updatedAt;
  }
}
```

#### Application Mapper
**File**: `src/application/blog/mappers/BlogMapper.js`

**Methods**:
- [ ] `toDto(blog)` - Aggregate → Response DTO
- [ ] `toListDto(blogs)` - Array of aggregates → Array of DTOs

---

### 6. ⏳ Refactor Controller (MEDIUM PRIORITY)

**File**: `src/infrastructure/http/controllers/blog.controller.js`

**Changes**:
- [ ] Inject use cases via DI container
- [ ] Remove direct repository/service calls
- [ ] Thin controller - only HTTP concerns
- [ ] Delegate all logic to use cases
- [ ] Handle errors (use cases throw, middleware catches)

**Example Refactor**:
```javascript
// BEFORE (current)
exports.createBlog = async (req, res, next) => {
  try {
    const blog = await blogService.create(req.user.id, req.body);
    res.status(201).json(blog);
  } catch (error) {
    next(error);
  }
};

// AFTER (hexagonal)
exports.createBlog = async (req, res, next) => {
  try {
    const createBlogUseCase = req.container.resolve('createBlogUseCase');
    const blog = await createBlogUseCase.execute({
      userId: req.user.id,
      ...req.body,
    });
    res.status(201).json(blog);
  } catch (error) {
    next(error);
  }
};
```

---

### 7. ⏳ Register in DI Container (HIGH PRIORITY)

**File**: `src/di/container.js`

**Registrations Needed**:
```javascript
const { asClass } = require('awilix');
const MongoBlogRepository = require('../infrastructure/persistence/mongoose/repositories/MongoBlogRepository');
const CreateBlogUseCase = require('../application/blog/use-cases/CreateBlog.usecase');
// ... other use cases

function registerRepositories() {
  container.register({
    blogRepository: asClass(MongoBlogRepository).singleton(),
  });
}

function registerUseCases() {
  container.register({
    createBlogUseCase: asClass(CreateBlogUseCase).scoped(),
    getBlogBySlugUseCase: asClass(GetBlogBySlugUseCase).scoped(),
    updateBlogUseCase: asClass(UpdateBlogUseCase).scoped(),
    likeBlogUseCase: asClass(LikeBlogUseCase).scoped(),
  });
}
```

---

### 8. ⏳ Testing (LOW PRIORITY - after implementation)

#### Unit Tests
- [ ] Test Blog aggregate business rules
- [ ] Test Value Objects validation
- [ ] Test Domain Events creation

#### Integration Tests
- [ ] Test Use Cases with mocked repository
- [ ] Test Repository with test database
- [ ] Test Controller end-to-end

#### E2E Tests
- [ ] Test API endpoints
- [ ] Test error responses
- [ ] Test authorization rules

---

## 📋 Phase 2 Completion Checklist

- [ ] Blog.aggregate.js created with all methods
- [ ] IBlogRepository.js interface defined
- [ ] MongoBlogRepository.js implemented
- [ ] All Blog use cases created (Create, Get, Update, Like, Delete)
- [ ] DTOs and mappers created
- [ ] blog.controller.js refactored to use cases
- [ ] DI container registrations complete
- [ ] All endpoints working (manual testing)
- [ ] Error handling consistent
- [ ] Events published correctly
- [ ] Frontend still works (no breaking changes)
- [ ] Performance within ±5% baseline

---

## 🧪 Testing Commands

```bash
# Test module loading
cd backend
node -e "require('./src/di/container'); console.log('✓ OK');"

# Test Blog aggregate (after creation)
node -e "const Blog = require('./src/domain/blog/aggregates/Blog.aggregate'); console.log('✓ Blog aggregate loaded');"

# Test repository (after creation)
node -e "const repo = require('./src/infrastructure/persistence/mongoose/repositories/MongoBlogRepository'); console.log('✓ Repository loaded');"

# Test use case (after creation)
node -e "const uc = require('./src/application/blog/use-cases/CreateBlog.usecase'); console.log('✓ Use case loaded');"

# Run backend
npm run dev

# Test API endpoint
curl -X POST http://localhost:5000/api/blogs \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","content":"..."}'
```

---

## 📚 Reference Files

**Architecture Docs**:
- `backend/src/domain/README.md` - DDD/Hexagonal guide
- `backend/REFACTORING_PROGRESS.md` - Progress tracking
- `backend/IMPLEMENTATION_SUMMARY.md` - What we built

**Existing Code to Reference**:
- `backend/src/models/Blog.js` - Current Mongoose model
- `backend/src/controllers/blog.controller.js` - Current controller
- `backend/src/services/blog.service.js` - Current service (logic to migrate)
- `backend/src/repositories/blog.repository.js` - Current repository (queries to migrate)

**Examples to Follow**:
- Value Objects → `domain/blog/value-objects/BlogStatus.vo.js`
- Domain Events → `domain/blog/events/BlogPublished.event.js`
- Error Classes → `domain/blog/errors/BlogNotFound.error.js`

---

## 💡 Tips & Gotchas

### When Creating Aggregates
- Enforce ALL business rules in the aggregate
- Keep aggregates small (no more than 3 entities deep)
- Return events from methods, don't publish them
- Make constructors private, use factory methods

### When Implementing Repositories
- Always return domain objects, never Mongoose docs
- Handle null cases gracefully (return null, don't throw)
- Use Mongoose's `.lean()` for read-only queries
- Support session parameter for transactions

### When Writing Use Cases
- One use case = one user action
- Coordinate, don't implement logic
- Catch domain errors, throw application errors
- Publish events AFTER successful save

### When Refactoring Controllers
- Controllers should be ~10 lines per method
- No business logic in controllers
- Let middleware handle errors
- Use DI to resolve dependencies

---

## 🎯 Session Goal

By end of next session, you should have:
1. ✅ Blog aggregate with core methods
2. ✅ Repository working with MongoDB
3. ✅ At least one use case functional (CreateBlog)
4. ✅ One endpoint refactored (POST /api/blogs)
5. ✅ Manual test passing (create blog via API)

This will prove the architecture works end-to-end!

---

## 🆘 If You Get Stuck

1. **Check existing code**: See how current blog.service.js implements logic
2. **Read examples**: Value Objects are good reference for structure
3. **Verify imports**: Make sure paths are correct
4. **Test incrementally**: Test aggregate, then repository, then use case
5. **Use existing models**: Mongoose models don't need to change yet

---

**Last Updated**: 2026-02-05
**Next Session Focus**: Blog.aggregate.js + Repository + First Use Case
