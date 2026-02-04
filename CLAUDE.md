# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### MongoDB (must be running before backend starts)
```bash
docker-compose up -d          # Start MongoDB + Mongo Express
docker-compose down           # Stop
docker-compose logs -f        # Follow logs
```
Mongo Express UI: `http://localhost:8081` (admin / admin123)

### Backend (`cd backend`)
```bash
npm run dev       # Start with nodemon + ts-node (port 5000)
npm run build     # Compile TypeScript to dist/
npm run start     # Run compiled production build
npm run seed      # Populate DB with admin/demo users and categories
npm run lint      # ESLint
```

### Frontend (`cd frontend`)
```bash
npm run dev       # Next.js dev server (port 3000)
npm run build     # Production build
npm run start     # Serve production build
npm run lint      # Next.js ESLint
```

### Test Accounts (created by `npm run seed`)
| Email | Password | Role |
|-------|----------|------|
| admin@mikitchen.com | admin123 | admin |
| demo@mikitchen.com | demo123 | user |

## Architecture Overview

### Monorepo layout
Two independent Node packages sharing a single `docker-compose.yml` for the database. No shared packages or workspace hoisting — install dependencies inside each folder independently.

### Backend — Express + Mongoose
- **Entry point**: `backend/src/app.ts` — wires middleware (helmet, CORS, rate-limit, body-parser) and mounts all route groups under `/api/*`.
- **Route → Controller pattern**: each domain has a matching pair in `routes/` and `controllers/`. Routes handle path definitions and call the relevant middleware (auth, validation); controllers contain the business logic.
- **Auth middleware** (`middleware/auth.middleware.ts`): `authenticate` (JWT required), `optionalAuth` (attaches user if token present, continues either way), `requireAdmin` (role check). Tokens carry `{ userId, role }`.
- **JWT flow**: access token (15 min) + refresh token (7 d, stored in DB on the User document). The refresh endpoint issues a new pair; the client-side axios interceptor handles automatic refresh on 401.
- **Notification side-effects**: `services/notification.service.ts` is called by controllers after user actions (like, comment, follow, blog status change). Any new feature that triggers notifications should call through this service.
- **Validation**: `express-validator` middleware applied per-route in the route files; the `validate` middleware from `middleware/validator.middleware.ts` collects and returns errors.
- **Image uploads**: Multer + Cloudinary. Cloudinary config is in `config/cloudinary.ts`; env vars (`CLOUDINARY_*`) must be populated for uploads to work.

### Frontend — Next.js 14 App Router
- **Route groups shape the layout tree**:
  - `(auth)/` — login & register, rendered without the main Header/Footer.
  - `(public)/` — home, blog listings, categories, user profiles. Wrapped in Header + Footer.
  - `(protected)/` — dashboard, create/edit blog, favorites, profile, notifications. The group's `layout.tsx` acts as the route guard, redirecting to `/login` when unauthenticated.
  - `admin/` — admin panel pages, each guarded for the admin role.
- **Global auth state**: `contexts/AuthContext.tsx` wraps the app. It persists tokens in `localStorage`, validates the session against `GET /api/auth/me` on mount, and exposes `login`, `register`, `logout`, `refreshUser`. Consume via the `useAuth()` hook.
- **API client** (`lib/api.ts`): A single Axios instance with the backend base URL. A request interceptor attaches the access token; a response interceptor transparently refreshes on 401. Grouped helper objects (`authApi`, `blogApi`, `userApi`, `commentApi`, `notificationApi`, `categoryApi`, `adminApi`) are the intended way to call endpoints — do not construct raw axios calls directly.
- **Rich text editor**: Tiptap (with image, link, and placeholder extensions) is used for blog content. Blog creation/editing pages manage the Tiptap editor instance.
- **Forms**: React Hook Form + Zod for validation schemas. Follow the existing pattern of defining a Zod schema, passing it to `useForm({ resolver: zodResolver(...) })`.
- **Styling**: Tailwind CSS with a custom orange primary palette (`primary-50` through `primary-950`). Utility merging via `tailwind-merge` + `clsx` — the `cn()` helper in `lib/utils.ts` is the standard classname composer.
- **UI component layer**: `components/ui/` contains generic reusable components (Button, Input, Modal, Pagination, etc.) re-exported from an `index.ts` barrel. Feature-specific components live in their own folders (`blog/`, `comment/`, `user/`, `layout/`).

### Blog publication flow
1. User creates a blog — it is saved with `status: "draft"` or `"pending"`.
2. When submitted for review it moves to `"pending"`.
3. An admin approves (`"published"`) or rejects (`"rejected"`, with a reason).
4. Approval/rejection triggers a notification to the author via the notification service.

### Data relationships (key Mongoose refs)
- `Blog.author` → User, `Blog.category` → Category
- `Comment.blog` → Blog, `Comment.parent` → Comment (nested replies)
- `Like` is a join document: `{ user, blog? }` or `{ user, comment? }` (unique compound indexes)
- `Favorite` and `Follow` are similarly simple join documents with unique compound indexes.
- `Notification` references `recipient`, optional `sender`, and optional `relatedBlog`/`relatedComment`.

### Environment variables
- **Backend** (`.env` in `backend/`): `PORT`, `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `CLOUDINARY_*`, `SMTP_*`, `FRONTEND_URL`.
- **Frontend** (`.env.local` in `frontend/`): `NEXT_PUBLIC_API_URL` (default `http://localhost:5000/api`).
- A `.env.example` exists in `backend/` with all required keys (values blank for secrets).
