# Casos Borde - Correcciones Implementadas

## ✅ Correcciones en blog.controller.js

### 1. **Sanitización HTML** ✅
**Problema:** No se sanitizaba HTML en campos de texto, permitiendo inyección de scripts.

**Solución Implementada:**
```javascript
const sanitizeHTML = (text) => {
  if (!text) return text;
  return text
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/<iframe[^>]*>.*?<\/iframe>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
};
```

Aplicado en:
- ✅ `createBlog()` - content y excerpt
- ✅ `updateBlog()` - content y excerpt

### 2. **Validación de Arrays Vacíos** ✅
**Problema:** No se validaban arrays vacíos en `recipe.ingredients` o `recipe.instructions`.

**Solución:**
```javascript
if (recipe.ingredients && recipe.ingredients.length === 0) {
  res.status(400).json({ message: 'Recipe must have at least one ingredient' });
  return;
}
if (recipe.instructions && recipe.instructions.length === 0) {
  res.status(400).json({ message: 'Recipe must have at least one instruction step' });
  return;
}
```

Aplicado en:
- ✅ `createBlog()`
- ✅ `updateBlog()`

### 3. **Eliminación de Imágenes de Cloudinary** ✅
**Problema:** Al eliminar un blog, la imagen quedaba huérfana en Cloudinary.

**Solución:**
```javascript
if (blog.featuredImage && blog.featuredImage.includes('cloudinary.com')) {
  try {
    const publicIdMatch = blog.featuredImage.match(/\/([^\/]+)\.[^.]+$/);
    if (publicIdMatch) {
      const publicId = `mikitchen/${publicIdMatch[1]}`;
      await deleteImage(publicId);
    }
  } catch (error) {
    console.error('Error deleting image from Cloudinary:', error);
    // Continue with blog deletion even if image deletion fails
  }
}
```

### 4. **Validación de Ownership** ✅
**Problema Original:** Ya estaba implementado correctamente.

```javascript
if (blog.author.toString() !== req.userId && req.user?.role !== 'admin') {
  res.status(403).json({ message: 'Not authorized to edit this blog' });
  return;
}
```

---

## ✅ Correcciones en auth.controller.js y auth.routes.js

### 1. **Validación de Formato de Email** ✅
**Problema Original:** Ya estaba implementado en las rutas con `express-validator`.

```javascript
body('email')
  .isEmail()
  .normalizeEmail()
  .withMessage('Valid email is required')
```

**Además:** El modelo User también valida con regex:
```javascript
match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
```

### 2. **Rate Limiting para Prevenir Fuerza Bruta** ✅
**Problema:** No había rate limiting específico para endpoints de autenticación.

**Solución:**
```javascript
// Login attempts: 5 por cada 15 minutos
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many login attempts, please try again later',
});

// Registration: 3 por hora
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: 'Too many accounts created, please try again later',
});
```

Aplicado en:
- ✅ `/register` endpoint
- ✅ `/login` endpoint

### 3. **Requisitos de Complejidad de Password** ✅
**Problema:** Password solo requería 6 caracteres, sin validación de complejidad.

**Solución en Rutas:**
```javascript
body('password')
  .isLength({ min: 8 })
  .withMessage('Password must be at least 8 characters')
  .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*$/)
  .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number')
```

**Solución en Modelo:**
```javascript
password: {
  minlength: [8, 'Password must be at least 8 characters'],
  validate: {
    validator: function(v) {
      return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(v);
    },
    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  }
}
```

**Requisitos:**
- ✅ Mínimo 8 caracteres (antes: 6)
- ✅ Al menos una letra mayúscula
- ✅ Al menos una letra minúscula
- ✅ Al menos un número

---

## ✅ Correcciones en comment.controller.js

### 1. **Validación de Longitud Máxima** ✅
**Problema Original:** Ya estaba implementado en el modelo (1000 caracteres).

**Mejora Adicional:** Validación explícita en controller:
```javascript
if (content.length > 1000) {
  res.status(400).json({ message: 'Comment cannot exceed 1000 characters' });
  return;
}
```

Aplicado en:
- ✅ `createComment()`
- ✅ `replyToComment()`

### 2. **Prevención de Comentarios Duplicados** ✅
**Problema:** No se prevenían comentarios duplicados consecutivos (spam).

**Solución:**
```javascript
// Check for duplicate consecutive comments (within 1 minute)
const recentComment = await Comment.findOne({
  blog: blogId,
  author: req.userId,
  content: content.trim(),
  createdAt: { $gte: new Date(Date.now() - 60000) },
});

if (recentComment) {
  res.status(400).json({ 
    message: 'Duplicate comment detected. Please wait before posting the same comment again.' 
  });
  return;
}
```

Aplicado en:
- ✅ `createComment()` - comentarios principales
- ✅ `replyToComment()` - respuestas

**Ventana:** 60 segundos (1 minuto)

### 3. **Soft-Delete de Comentarios** ✅
**Problema Original:** Ya estaba implementado correctamente.

```javascript
// Soft delete
comment.status = 'deleted';
await comment.save();
```

El modelo tiene:
```javascript
status: {
  type: String,
  enum: ['active', 'hidden', 'deleted'],
  default: 'active',
}
```

---

## 🆕 Utilidad Adicional: Validación de Imágenes

Creado [imageValidator.js](backend/src/utils/imageValidator.js) para futuras mejoras:

### Características:
- ✅ Validación de contenido real del archivo (no solo extensión) usando `sharp`
- ✅ Validación de dimensiones (100px min, 4096px max)
- ✅ Validación de tamaño (5MB max)
- ✅ Validación de MIME types permitidos
- ✅ Sanitización de nombres de archivo
- ✅ Sistema de cuotas (placeholder para implementación futura)

### Uso (cuando se implemente upload local):
```javascript
const { validateImage } = require('../utils/imageValidator');

const result = await validateImage(filePath);
if (!result.valid) {
  return res.status(400).json({ message: result.error });
}
```

**Nota:** Actualmente el proyecto usa Cloudinary para uploads directos desde el frontend, por lo que no hay middleware de upload local. Esta utilidad está lista para cuando se implemente.

---

## 📊 Resumen de Mejoras

| Categoría | Problema | Estado |
|-----------|----------|--------|
| **Blog Controller** |
| Sanitización HTML | No sanitizaba scripts | ✅ Corregido |
| Arrays vacíos | No validaba ingredients/instructions | ✅ Corregido |
| Imágenes huérfanas | No borraba de Cloudinary | ✅ Corregido |
| Validación ownership | - | ✅ Ya implementado |
| **Auth** |
| Formato email | - | ✅ Ya implementado |
| Rate limiting | Sin protección fuerza bruta | ✅ Corregido |
| Password débil | Solo 6 chars, sin complejidad | ✅ Corregido |
| **Comments** |
| Longitud máxima | - | ✅ Ya implementado |
| Comentarios duplicados | Sin prevención spam | ✅ Corregido |
| Soft-delete | - | ✅ Ya implementado |
| **Upload/Images** |
| Validación contenido | - | ✅ Utilidad creada |
| Dimensiones | - | ✅ Utilidad creada |
| Cuotas usuario | - | 🔄 Placeholder |

---

## 🔒 Seguridad Mejorada

### Antes:
- ❌ Posible XSS via HTML injection
- ❌ Ataques de fuerza bruta sin límite
- ❌ Passwords débiles (6 chars)
- ❌ Spam de comentarios sin control

### Después:
- ✅ HTML sanitizado (scripts, iframes, javascript:)
- ✅ Rate limiting: 5 intentos de login / 15 min
- ✅ Rate limiting: 3 registros / hora
- ✅ Passwords: 8+ chars con mayúscula, minúscula y número
- ✅ Anti-spam: ventana de 1 minuto para duplicados

---

## 🚀 Próximas Mejoras Recomendadas

1. **Implementar cuotas de almacenamiento por usuario**
   - Tracking de imágenes subidas
   - Límite total de storage

2. **Agregar verificación de email**
   - Tokens de verificación
   - Re-envío de email

3. **2FA (Two-Factor Authentication)**
   - TOTP con authenticator apps
   - Backup codes

4. **Logs de auditoría**
   - Tracking de acciones sensibles
   - Detección de comportamientos sospechosos

5. **Content Security Policy (CSP)**
   - Headers de seguridad adicionales
   - Prevención de XSS avanzado

6. **Implementar CAPTCHA**
   - En registro y login después de fallos
   - Prevención de bots
