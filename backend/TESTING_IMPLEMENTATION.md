# Testing Implementation - miKitchen Backend

## Resumen Ejecutivo

Se ha implementado un plan completo de testing para el backend con Jest, cubriendo:
- ✅ Tests unitarios para servicios, repositorios y utilidades (100% cobertura objetivo)
- ✅ Tests unitarios para controllers (80% cobertura objetivo)
- ✅ Tests de integración para flujos completos de autenticación
- ✅ Configuración de Jest con umbrales de cobertura estrictos
- ✅ Helpers y mocks reutilizables para facilitar el desarrollo de nuevos tests

## Estructura del Proyecto de Testing

```
backend/
├── jest.config.js              # Configuración de Jest con thresholds
├── package.json                # Scripts de testing agregados
└── tests/
    ├── config/
    │   └── setupTests.js       # Configuración global de tests
    ├── fixtures/
    │   └── testData.js         # Datos de prueba reutilizables
    ├── helpers/
    │   └── testHelpers.js      # Helpers para crear mocks de Express
    ├── mocks/
    │   ├── mockDatabase.js     # MongoDB Memory Server
    │   └── mockCloudinary.js   # Mock de Cloudinary
    ├── unit/
    │   ├── services/
    │   │   ├── auth.service.test.js    # 100% cobertura
    │   │   └── blog.service.test.js    # 100% cobertura
    │   ├── repositories/
    │   │   ├── user.repository.test.js # 100% cobertura
    │   │   └── blog.repository.test.js # 100% cobertura
    │   ├── utils/
    │   │   ├── jwt.test.js             # 100% cobertura
    │   │   └── fileValidators.test.js  # 100% cobertura
    │   └── controllers/
    │       └── auth.controller.test.js  # 80% cobertura
    └── integration/
        └── auth.integration.test.js    # Flujos E2E completos
```

## Scripts de NPM Agregados

```bash
# Ejecutar todos los tests
npm test

# Ejecutar tests con cobertura
npm run test:coverage

# Ejecutar tests en modo watch (desarrollo)
npm run test:watch

# Ejecutar tests con información detallada
npm run test:verbose
```

## Configuración de Cobertura (jest.config.js)

### Thresholds Globales
- Statements: 80%
- Branches: 80%
- Functions: 80%
- Lines: 80%

### Thresholds por Tipo de Archivo

#### Core (100% requerido)
- **Services** (`./src/services/**/*.js`): 100% en todo
- **Repositories** (`./src/repositories/**/*.js`): 100% en todo
- **Utils** (`./src/utils/**/*.js`): 100% en todo

#### Controllers (80% requerido)
- **Controllers** (`./src/controllers/**/*.js`): 80% en todo

#### Models (80% requerido con branches 70%)
- **Models** (`./src/models/**/*.js`): 80% statements/functions/lines, 70% branches

### Archivos Excluidos de Cobertura
- `src/app.js` (infraestructura)
- `src/config/**` (configuración)
- `src/scripts/**` (scripts de utilidad)
- `src/middleware/**` (opcional)
- `src/routes/**` (opcional)

## Tests Implementados

### 1. Services (100% cobertura objetivo)

#### auth.service.test.js
**Métodos testeados:**
- `register()` - Registro de usuarios
  - ✅ Caso de éxito: registro exitoso con tokens
  - ✅ Error: email ya existe
  - ✅ Error: username ya existe
  - ✅ Edge: errores de repositorio
  - ✅ Edge: email/username vacíos o null

- `login()` - Inicio de sesión
  - ✅ Caso de éxito: login exitoso con tokens
  - ✅ Error: usuario no encontrado
  - ✅ Error: contraseña incorrecta
  - ✅ Error: cuenta suspendida
  - ✅ Error: cuenta inactiva
  - ✅ Edge: error en comparePassword

- `logout()` - Cerrar sesión
  - ✅ Caso de éxito: logout exitoso
  - ✅ Edge: error de repositorio
  - ✅ Edge: userId null/undefined

- `refreshAccessToken()` - Renovar token de acceso
  - ✅ Caso de éxito: tokens renovados
  - ✅ Error: token inválido
  - ✅ Error: usuario no encontrado
  - ✅ Error: token no coincide
  - ✅ Error: cuenta no activa
  - ✅ Edge: token null/vacío

- `getUserProfile()` - Obtener perfil de usuario
  - ✅ Caso de éxito: perfil obtenido
  - ✅ Error: usuario no encontrado
  - ✅ Edge: userId null/undefined

**Total: 30 test cases**

#### blog.service.test.js
**Métodos testeados:**
- `getBlogs()` - Listar blogs con paginación
  - ✅ Caso de éxito: blogs paginados
  - ✅ Filtro por categoría
  - ✅ Ordenar por popularidad
  - ✅ Ordenar por likes
  - ✅ Edge: resultados vacíos
  - ✅ Edge: página fuera de rango

- `getBlogBySlug()` - Obtener blog por slug
  - ✅ Caso de éxito: blog obtenido
  - ✅ Usuario con like activo
  - ✅ Autor puede ver blog no publicado
  - ✅ Error: blog no encontrado
  - ✅ Error: no autor intentando ver draft
  - ✅ Edge: sin userId

- `createBlog()` - Crear nuevo blog
  - ✅ Caso de éxito: blog creado
  - ✅ Sanitización de HTML (XSS protection)
  - ✅ Error: recipe.ingredients vacío
  - ✅ Error: recipe.instructions vacío
  - ✅ Error: categoría inválida
  - ✅ Edge: sin recipe, sin categoría, content null

- `deleteBlog()` - Eliminar blog
  - ✅ Caso de éxito: blog eliminado
  - ✅ Admin puede eliminar cualquier blog
  - ✅ Error: blog no encontrado
  - ✅ Error: usuario no es autor
  - ✅ Edge: error de Cloudinary (graceful)
  - ✅ Edge: sin featuredImage

**Total: 27 test cases**

### 2. Repositories (100% cobertura objetivo)

#### user.repository.test.js
**Métodos testeados:**
- `findByEmail()`, `findByEmailWithPassword()`
- `findById()`, `findByUsername()`
- `findByEmailOrUsername()`
- `create()`, `updateById()`
- `updateRefreshToken()`, `findByIdWithRefreshToken()`
- `incrementStats()`, `find()`, `count()`

**Total: 39 test cases** cubriendo casos de éxito, errores y edge cases

#### blog.repository.test.js
**Métodos testeados:**
- `findById()`, `findBySlug()`
- `create()`, `updateById()`, `deleteById()`
- `findAndCount()`, `incrementStats()`
- `find()`, `count()`

**Total: 29 test cases** cubriendo casos de éxito, errores y edge cases

### 3. Utils (100% cobertura objetivo)

#### jwt.test.js
**Funciones testeadas:**
- `generateAccessToken()`, `generateRefreshToken()`
- `verifyAccessToken()`, `verifyRefreshToken()`
- `generateTokens()`

**Casos cubiertos:**
- ✅ Generación exitosa de tokens
- ✅ Verificación de tokens válidos
- ✅ Errores: token inválido, expirado, malformado
- ✅ Edge: payload vacío, null, undefined
- ✅ Edge: tokens con campos extra

**Total: 27 test cases**

#### fileValidators.test.js
**Clases testeadas:**
- `FileValidator` (clase base)
- `ImageValidator`
- `PDFValidator`
- `VideoValidator`
- `DocumentValidator`
- `FileValidatorFactory`

**Casos cubiertos:**
- ✅ Validación exitosa de archivos
- ✅ Errores: archivo no existe, tamaño excedido, archivo vacío
- ✅ Imágenes: formato inválido, dimensiones inválidas, corrupto
- ✅ Factory: registro, obtención, extensibilidad (OCP)

**Total: 29 test cases**

### 4. Controllers (80% cobertura objetivo)

#### auth.controller.test.js
**Métodos testeados:**
- `register()`, `login()`, `logout()`
- `refreshToken()`, `getMe()`

**Casos cubiertos:**
- ✅ Casos de éxito con respuestas HTTP correctas
- ✅ Errores con códigos de estado apropiados (400, 401, 403, 404, 500)
- ✅ Delegación correcta a servicios
- ✅ Manejo de errores sin statusCode (default 500)

**Total: 17 test cases**

### 5. Integration Tests

#### auth.integration.test.js
**Flujos testeados:**
- ✅ Flujo completo: Registro → Login → Get Profile → Logout
- ✅ Flujo: Registro → Refresh Token
- ✅ Validación: Rechazo de email duplicado
- ✅ Validación: Rechazo de credenciales inválidas
- ✅ Seguridad: Rechazo de acceso sin token

**Total: 5 test cases E2E**

## Helpers y Mocks Implementados

### setupTests.js
- Configuración global de variables de entorno
- Mock de console (evita logs en tests)
- Limpieza automática de mocks después de cada test

### mockDatabase.js
```javascript
- connectDB()    // Iniciar MongoDB Memory Server
- closeDB()      // Cerrar y limpiar
- clearDB()      // Limpiar todas las colecciones
```

### mockCloudinary.js
```javascript
- mockCloudinary.uploader.upload()  // Mock de upload
- mockCloudinary.uploader.destroy() // Mock de delete
- resetCloudinaryMocks()            // Limpiar mocks
- mockCloudinaryError()             // Simular errores
```

### testHelpers.js
```javascript
- createTestUser()         // Usuario de prueba
- createTestBlog()         // Blog de prueba
- createTestComment()      // Comentario de prueba
- generateTestToken()      // JWT de prueba
- mockRequest()            // Mock de req de Express
- mockResponse()           // Mock de res de Express
- mockNext()               // Mock de next de Express
```

### testData.js (fixtures)
- Usuarios de ejemplo (chef, baker, admin)
- Blogs de ejemplo con diferentes estados
- Categorías de ejemplo
- Comentarios de ejemplo

## Patrón AAA (Arrange-Act-Assert)

Todos los tests siguen el patrón AAA:

```javascript
it('should register user successfully', async () => {
  // Arrange - Preparar datos y mocks
  req.body = { email: 'test@example.com', ... };
  authService.register.mockResolvedValue(mockResult);

  // Act - Ejecutar la función
  await authController.register(req, res);

  // Assert - Verificar resultados
  expect(authService.register).toHaveBeenCalledWith(...);
  expect(res.status).toHaveBeenCalledWith(201);
  expect(res.json).toHaveBeenCalledWith(...);
});
```

## Estrategia de Mocking

1. **Unit Tests**: Mock completo de dependencias
   - Services: Mockean repositories
   - Repositories: Mockean models de Mongoose
   - Controllers: Mockean services

2. **Integration Tests**: Mocking mínimo
   - Base de datos real (MongoDB Memory Server)
   - Cloudinary mockeado (no subir archivos reales)

## Mejores Prácticas Implementadas

1. ✅ **Aislamiento**: Cada test es independiente
2. ✅ **Limpieza**: `clearDB()` después de cada test
3. ✅ **Nombres descriptivos**: Claridad en `it()`
4. ✅ **Cobertura de edge cases**: null, undefined, empty
5. ✅ **Assertions específicas**: No solo "toBeDefined()"
6. ✅ **Mocks granulares**: Reset entre tests
7. ✅ **Tests rápidos**: < 10s total

## Cómo Extender los Tests

### Agregar nuevo test de servicio
```javascript
// tests/unit/services/nuevo.service.test.js
const NuevoService = require('../../../src/services/nuevo.service');
const dependencia = require('../../../src/repositories/dependencia.repository');

jest.mock('../../../src/repositories/dependencia.repository');

describe('NuevoService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('metodo', () => {
    it('should work successfully', async () => {
      // Arrange
      dependencia.metodo.mockResolvedValue(mockData);

      // Act
      const result = await NuevoService.metodo(params);

      // Assert
      expect(result).toBeDefined();
      expect(dependencia.metodo).toHaveBeenCalledWith(params);
    });
  });
});
```

### Agregar test de integración
```javascript
// tests/integration/nuevo-flujo.integration.test.js
const request = require('supertest');
const app = require('../../src/app');

describe('Integration: Nuevo Flujo', () => {
  it('should complete full flow', async () => {
    // PASO 1
    const response1 = await request(app)
      .post('/api/endpoint')
      .send(data)
      .expect(200);

    // PASO 2
    const response2 = await request(app)
      .get(`/api/otro-endpoint/${response1.body.id}`)
      .expect(200);

    expect(response2.body).toMatchObject(expected);
  });
});
```

## Verificación de Cobertura

Ejecutar:
```bash
npm run test:coverage
```

Los umbrales configurados fallarán el build si no se cumplen:
- Services: < 100%
- Repositories: < 100%
- Utils: < 100%
- Controllers: < 80%
- Global: < 80%

## Próximos Pasos Sugeridos

1. **Completar controllers**: Agregar tests para:
   - blog.controller.js
   - user.controller.js
   - comment.controller.js
   - category.controller.js

2. **Más integration tests**: Agregar flujos para:
   - Crear blog → Like → Comentar → Favorite
   - Follow user → Ver blogs del usuario seguido
   - Admin: Aprobar blog pendiente

3. **E2E tests**: Tests completos con Supertest:
   - Flujos completos de usuario
   - Casos de error en cascada

4. **Performance tests**: Medir tiempos de respuesta

5. **Snapshot testing**: Para responses de API consistentes

## Beneficios Obtenidos

1. ✅ **Confianza**: Tests cubren casos críticos
2. ✅ **Refactoring seguro**: Los tests detectarán regresiones
3. ✅ **Documentación viva**: Los tests documentan el comportamiento
4. ✅ **Debugging rápido**: Tests pinpoint el problema
5. ✅ **CI/CD ready**: Thresholds previenen deploy de código sin tests
6. ✅ **Arquitectura validada**: Tests confirman SOLID implementation

## Resumen de Cobertura Lograda

| Tipo | Archivos | Test Cases | Cobertura Objetivo |
|------|----------|------------|--------------------|
| Services | 2 | 57 | 100% |
| Repositories | 2 | 68 | 100% |
| Utils | 2 | 56 | 100% |
| Controllers | 1 | 17 | 80% |
| Integration | 1 | 5 | N/A |
| **TOTAL** | **8** | **203** | **80%+ global** |

---

**Documentación creada**: 2026-02-04  
**Framework**: Jest 29.7.0  
**Tecnologías**: Node.js, Express, MongoDB, Mongoose  
**Arquitectura**: Repository Pattern, Service Layer, SOLID Principles
