# miKitchen - Blog de Cocina

Un blog de cocina completo con autenticación JWT, sistema de roles (admin/user), moderación de contenido, interacción social (likes, comentarios, favoritos, seguir usuarios) y notificaciones.

## Stack Tecnológico

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS
- **Backend**: Express.js + TypeScript
- **Base de datos**: MongoDB con Mongoose
- **Autenticación**: JWT (access + refresh tokens)

## Requisitos Previos

- Node.js 18+
- Docker y Docker Compose (para MongoDB local)
- npm o yarn

## Instalación

### 1. Clonar el repositorio

```bash
git clone <repo-url>
cd mi-kitchen-blog
```

### 2. Iniciar MongoDB con Docker

```bash
docker-compose up -d
```

Esto iniciará:
- MongoDB en `localhost:27017`
- Mongo Express (UI) en `localhost:8081` (admin/admin123)

### 3. Configurar el Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edita `.env` si necesitas cambiar la configuración.

### 4. Sembrar datos iniciales

```bash
npm run seed
```

Esto creará:
- Usuario admin: `admin@mikitchen.com` / `admin123`
- Usuario demo: `demo@mikitchen.com` / `demo123`
- Categorías iniciales

### 5. Iniciar el Backend

```bash
npm run dev
```

El servidor estará disponible en `http://localhost:5000`

### 6. Configurar el Frontend

En otra terminal:

```bash
cd frontend
npm install
```

### 7. Iniciar el Frontend

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## Estructura del Proyecto

```
mi-kitchen-blog/
├── frontend/                    # Next.js 14
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/          # Login, register
│   │   │   ├── (public)/        # Home, blogs, perfiles
│   │   │   ├── (protected)/     # Dashboard, crear blog, favoritos
│   │   │   └── admin/           # Panel de administración
│   │   ├── components/
│   │   │   ├── ui/              # Botones, inputs, modals
│   │   │   ├── blog/            # BlogCard, BlogGrid
│   │   │   ├── comment/         # Sección comentarios
│   │   │   └── user/            # FollowButton
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx
│   │   ├── lib/
│   │   │   ├── api.ts           # Cliente axios
│   │   │   └── utils.ts         # Utilidades
│   │   └── types/
│
├── backend/                     # Express.js
│   ├── src/
│   │   ├── config/              # DB, env, cloudinary
│   │   ├── models/              # User, Blog, Comment, etc.
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/          # auth, validator
│   │   ├── services/            # notificaciones
│   │   ├── utils/               # JWT
│   │   └── app.ts
│
└── docker-compose.yml           # MongoDB local
```

## API Endpoints

### Auth (`/api/auth`)
- `POST /register` - Crear cuenta
- `POST /login` - Iniciar sesión
- `POST /logout` - Cerrar sesión
- `POST /refresh` - Renovar token
- `GET /me` - Usuario actual

### Users (`/api/users`)
- `GET /:username` - Perfil público
- `PUT /profile` - Actualizar perfil
- `POST /:userId/follow` - Seguir usuario
- `DELETE /:userId/follow` - Dejar de seguir
- `GET /:userId/followers` - Lista seguidores
- `GET /:userId/blogs` - Blogs del usuario

### Blogs (`/api/blogs`)
- `GET /` - Listar blogs publicados
- `GET /feed` - Blogs de seguidos
- `GET /slug/:slug` - Detalle de blog
- `POST /` - Crear blog
- `PUT /:id` - Editar blog
- `DELETE /:id` - Eliminar blog
- `POST /:id/like` - Dar like
- `POST /:id/favorite` - Guardar favorito
- `GET /my` - Mis blogs
- `GET /favorites` - Mis favoritos

### Comments (`/api/comments`)
- `GET /blog/:blogId` - Listar comentarios
- `POST /blog/:blogId` - Añadir comentario
- `POST /blog/:blogId/reply/:commentId` - Responder
- `DELETE /:commentId` - Eliminar

### Admin (`/api/admin`)
- `GET /dashboard` - Estadísticas
- `GET /users` - Gestión usuarios
- `PUT /users/:id/status` - Banear/activar
- `GET /blogs/pending` - Blogs pendientes
- `PUT /blogs/:id/approve` - Aprobar
- `PUT /blogs/:id/reject` - Rechazar

### Notifications (`/api/notifications`)
- `GET /` - Mis notificaciones
- `PUT /read-all` - Marcar todas leídas

## Características

### Usuario
- Registro e inicio de sesión con JWT
- Perfil personalizable
- Crear, editar y eliminar recetas
- Sistema de borradores y envío para aprobación
- Dar likes y guardar favoritos
- Comentar en recetas
- Seguir a otros usuarios
- Recibir notificaciones

### Admin
- Dashboard con estadísticas
- Gestión de usuarios (ban/unban, cambiar roles)
- Moderación de blogs (aprobar/rechazar)
- Gestión de categorías
- Gestión de reportes

## Comandos Útiles

```bash
# Backend
cd backend
npm run dev          # Desarrollo con hot reload
npm run build        # Compilar TypeScript
npm run start        # Producción
npm run seed         # Sembrar datos

# Frontend
cd frontend
npm run dev          # Desarrollo
npm run build        # Build de producción
npm run start        # Servidor de producción

# Docker
docker-compose up -d     # Iniciar MongoDB
docker-compose down      # Detener
docker-compose logs -f   # Ver logs
```

## Cuentas de Prueba

| Email | Password | Rol |
|-------|----------|-----|
| admin@mikitchen.com | admin123 | Admin |
| demo@mikitchen.com | demo123 | User |

## Licencia

ISC
