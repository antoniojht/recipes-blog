# Levantamiento del proyecto — miKitchen

## Requisitos previos

| Herramienta | Versión mínima | Nota |
|---|---|---|
| Node.js | 18 LTS | Se desarrolló con v22. cualquier 18+ funciona |
| npm | 9+ | Se instala junto con Node |
| Docker Desktop | cualquier reciente | Necesario para MongoDB; debe estar **corriendo** antes de iniciar el backend |
| Git | cualquier | Para clonar y trabajar con el repo |

No se necesitan ni MongoDB ni mongo-express instalados localmente; los levanta Docker Compose automáticamente.

---

## Paso a paso

### 1. Clonar el repositorio

```bash
git clone <url-del-repo>
cd mi-kitchen-blog
```

### 2. Instalar dependencias

Backend y frontend son paquetes independientes — instalar en cada uno por separado:

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 3. Variables de entorno

**Backend** — copiar el ejemplo y completar los valores que necesites:

```bash
cd backend
cp .env.example .env
```

El archivo `.env` tiene estos valores por defecto que funcionan para desarrollo local sin cambios:

| Variable | Valor por defecto | Cambiarlo si… |
|---|---|---|
| `PORT` | `5000` | Usas otro puerto |
| `MONGODB_URI` | `mongodb://localhost:27017/mikitchen` | Cambias la configuración de Mongo |
| `JWT_ACCESS_SECRET` | `your-access-secret-key-change-in-production` | Deployes a producción |
| `JWT_REFRESH_SECRET` | `your-refresh-secret-key-change-in-production` | Deployes a producción |
| `JWT_ACCESS_EXPIRES_IN` | `15m` | — |
| `JWT_REFRESH_EXPIRES_IN` | `7d` | — |
| `FRONTEND_URL` | `http://localhost:3000` | Cambias el puerto del frontend |

Las variables de Cloudinary (`CLOUDINARY_*`) y SMTP (`SMTP_*`) son opcionales para desarrollo básico. Sin ellas las subidas de imágenes y los correos simplemente no funcionan pero el resto de la app sigue andando.

**Frontend** — ya tiene un `.env.local` con el valor correcto:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Si cambiaste el `PORT` del backend, actualizá esta URL.

### 4. Levantar MongoDB con Docker

Asegúrate de que **Docker Desktop esté activo** (se ve en la bandeja del sistema). Luego, desde la raíz del proyecto:

```bash
docker-compose up -d
```

Esto inicia dos contenedores:

| Contenedor | Puerto | Qué es |
|---|---|---|
| `mikitchen-mongodb` | 27017 | MongoDB 7.0 (la base de datos) |
| `mikitchen-mongo-express` | 8081 | GUI web para browsear la DB |

Para verificar que están corriendo:

```bash
docker-compose ps
```

Ambos deben mostrar estado `running`.

Mongo Express queda accesible en `http://localhost:8081` con usuario `admin` y contraseña `admin123`.

### 5. Poblar la base de datos (opcional pero recomendado)

El seed crea un usuario admin, un usuario demo y las categorías iniciales:

```bash
cd backend
npm run seed
```

Cuentas creadas:

| Email | Contraseña | Rol |
|---|---|---|
| admin@mikitchen.com | admin123 | admin |
| demo@mikitchen.com | demo123 | user |

### 6. Iniciar el backend

```bash
cd backend
npm run dev
```

Se levanta en `http://localhost:5000`. Con `nodemon` se reinicia automáticamente al guardar cambios.

### 7. Iniciar el frontend

En otra terminal:

```bash
cd frontend
npm run dev
```

Se levanta en `http://localhost:3000`.

---

## Resumen del orden

```
1. Docker Desktop activo
2. npm install  (backend + frontend)
3. .env configurado  (backend)
4. docker-compose up -d
5. npm run seed  (backend, opcional)
6. npm run dev  (backend)
7. npm run dev  (frontend)
```

---

## Comandos útiles de mantenimiento

```bash
# Detener los contenedores de Docker (conserva los datos)
docker-compose down

# Ver logs de MongoDB en tiempo real
docker-compose logs -f mongodb

# Eliminar datos de la base de datos (los contenedores se recryan con datos vacíos)
docker volume rm mi-kitchen-blog_mongodb_data

# Reinstalar dependencias desde scratch
cd backend && rm -rf node_modules && npm install
cd frontend && rm -rf node_modules && npm install
```
