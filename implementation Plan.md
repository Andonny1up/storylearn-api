# Migración Backend: Django REST → Node.js (Express)

## Contexto

Migrar el backend de **English Stories** (actualmente en Django REST Framework) a **Node.js con Express**, aprovechando el hosting en Hostinger (Node 22). El proyecto es una plataforma de aprendizaje de inglés mediante historias con audio, sistema de suscripciones y progreso de usuario.

> [!IMPORTANT]
> **Filosofía**: Tú programas, yo guío. Iremos paso a paso, módulo por módulo, aplicando principios SOLID y Clean Architecture. Cada paso será un reto que tú resolverás.

## Resumen del Proyecto Django Actual

### Dominios de Negocio (3 apps Django)

| Dominio | Modelos | Endpoints Principales |
|---|---|---|
| **Users** | `User` (AbstractUser con email como login) | Register, Login (JWT), Me, Profile, Change Password |
| **Stories** | `Avatar`, `Category`, `Story`, `StorySegment`, `UserProgress` | CRUD Stories, Segments, Progress tracking |
| **Subscriptions** | `Plan`, `Subscription`, `SubscriptionHistory` | Plans, Create/Renew/Cancel subscription |

### Integraciones Externas
- **Cloudflare R2** para almacenamiento de audios (compatible con S3)
- **JWT** para autenticación
- **PostgreSQL** en NeonDB (actualmente dormida, gratis)

---

## User Review Required

> [!IMPORTANT]
> **Nombre del proyecto**: Sugiero llamar la carpeta **`storylearn-api`** en vez de `english_stories`. Es más profesional, descriptivo, y si algún día lo pones en un CV o GitHub, comunica mejor lo que hace. Otras opciones: `narratio-api`, `storify-api`. ¿Te gusta alguno?

> [!WARNING]
> **Base de datos MySQL vs PostgreSQL**: Hostinger ofrece MySQL. Tu DB actual está en PostgreSQL (NeonDB). La migración de datos es posible pero hay diferencias sutiles (tipos de datos, funciones). Si ya tienes la DB gratis en NeonDB y puedes conectarte desde Hostinger, sería más fácil seguir con PostgreSQL (usando el ORM de Node la diferencia es mínima). Si prefieres MySQL para tener todo en Hostinger, se puede pero la migración de datos requiere un paso extra.

> [!CAUTION]
> **Seguridad**: Tu archivo `.env` tiene credenciales de Cloudflare R2 y la URL de NeonDB expuestas. Cuando migremos, aseguraremos que el `.gitignore` las proteja desde el inicio.

## Open Questions

1. **¿Qué ORM prefieres?**
   - **Prisma** (el más moderno, type-safe, migraciones automáticas, muy popular en 2025+)
   - **Sequelize** (el clásico de Node.js, similar a Django ORM en concepto)
   - **TypeORM** (orientado a clases, más parecido al estilo Django)
   
   *Mi recomendación: **Prisma**, es el estándar actual y tiene una DX increíble.*

2. **¿TypeScript o JavaScript puro?** TypeScript te daría autocompletado y detección de errores en tiempo de desarrollo (muy útil para SOLID). JavaScript puro es más ligero para practicar. ¿Cuál prefieres?

3. **¿Base de datos final?** ¿Seguimos con PostgreSQL en NeonDB o migramos a MySQL en Hostinger?

---

## Arquitectura Propuesta (Clean Architecture + SOLID)

```
storylearn-api/
├── src/
│   ├── config/                  # Configuración centralizada
│   │   ├── database.js          # Conexión a DB
│   │   ├── env.js               # Variables de entorno validadas
│   │   └── cloudflare.js        # Config de R2/S3
│   │
│   ├── modules/                 # Módulos por dominio (como las apps de Django)
│   │   ├── auth/                # Autenticación (JWT)
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.service.js
│   │   │   ├── auth.routes.js
│   │   │   └── auth.middleware.js
│   │   │
│   │   ├── users/
│   │   │   ├── user.controller.js
│   │   │   ├── user.service.js
│   │   │   ├── user.repository.js    # Acceso a datos (SOLID: Dependency Inversion)
│   │   │   ├── user.routes.js
│   │   │   └── user.validator.js     # Validaciones de entrada
│   │   │
│   │   ├── stories/
│   │   │   ├── story.controller.js
│   │   │   ├── story.service.js
│   │   │   ├── story.repository.js
│   │   │   ├── story.routes.js
│   │   │   ├── story.validator.js
│   │   │   ├── segment.controller.js
│   │   │   ├── segment.service.js
│   │   │   └── category.controller.js
│   │   │
│   │   ├── progress/
│   │   │   ├── progress.controller.js
│   │   │   ├── progress.service.js
│   │   │   ├── progress.repository.js
│   │   │   └── progress.routes.js
│   │   │
│   │   └── subscriptions/
│   │       ├── subscription.controller.js
│   │       ├── subscription.service.js
│   │       ├── subscription.repository.js
│   │       ├── subscription.routes.js
│   │       └── plan.controller.js
│   │
│   ├── shared/                  # Código compartido entre módulos
│   │   ├── middlewares/
│   │   │   ├── errorHandler.js      # Manejo global de errores
│   │   │   ├── authGuard.js         # Middleware de autenticación JWT
│   │   │   └── subscriptionGuard.js # Verificar suscripción activa
│   │   ├── errors/
│   │   │   └── AppError.js          # Clase de error personalizada
│   │   └── utils/
│   │       ├── pagination.js
│   │       └── response.js          # Formato estándar de respuestas
│   │
│   └── app.js                   # Setup de Express (middlewares, rutas)
│
├── prisma/                      # Schema y migraciones del ORM
│   └── schema.prisma
│
├── .env
├── .env.example
├── .gitignore
├── package.json
└── server.js                    # Entry point (inicia el servidor)
```

### Principios SOLID Aplicados

| Principio | Cómo se aplica |
|---|---|
| **S** - Single Responsibility | Cada archivo tiene UNA responsabilidad: `controller` maneja HTTP, `service` maneja lógica de negocio, `repository` maneja la DB |
| **O** - Open/Closed | Los middlewares son extensibles sin modificar el código existente (ej: agregar un nuevo guard) |
| **L** - Liskov Substitution | Los repositorios exponen la misma interfaz; si cambias de Prisma a Sequelize, solo cambias el repository |
| **I** - Interface Segregation | Cada módulo expone solo lo que necesita (ej: `user.service` no expone métodos de subscripción) |
| **D** - Dependency Inversion | Los controllers dependen de services (abstracciones), no directamente del ORM |

### Equivalencias Django → Node.js

| Django REST | Node.js (Express) |
|---|---|
| `models.py` | Prisma Schema (`schema.prisma`) |
| `serializers.py` | Validators (Zod/Joi) + Response formatters |
| `views.py` (ViewSet) | `controller.js` + `service.js` |
| `urls.py` | `routes.js` |
| `permissions.py` | Middlewares (`authGuard.js`, `subscriptionGuard.js`) |
| `settings.py` | `config/env.js` + `config/database.js` |
| Django ORM queries | Prisma Client queries |

---

## Proposed Changes (Fases de Implementación)

### Fase 1: Fundación del Proyecto
Inicializar el proyecto Node.js, configurar Express, estructura de carpetas, variables de entorno, y conexión a base de datos.

#### [NEW] `package.json` — Dependencias del proyecto
#### [NEW] `server.js` — Entry point
#### [NEW] `src/app.js` — Setup de Express
#### [NEW] `src/config/env.js` — Variables de entorno validadas
#### [NEW] `src/config/database.js` — Conexión a DB via Prisma
#### [NEW] `prisma/schema.prisma` — Modelos de datos (equivalente a todos los `models.py`)
#### [NEW] `src/shared/errors/AppError.js` — Clase de error personalizada
#### [NEW] `src/shared/middlewares/errorHandler.js` — Error handler global

---

### Fase 2: Módulo de Autenticación (Auth + Users)
Migrar registro, login JWT, perfil, cambio de contraseña.

#### [NEW] `src/modules/auth/auth.controller.js`
#### [NEW] `src/modules/auth/auth.service.js`
#### [NEW] `src/modules/auth/auth.routes.js`
#### [NEW] `src/modules/auth/auth.middleware.js`
#### [NEW] `src/modules/users/user.controller.js`
#### [NEW] `src/modules/users/user.service.js`
#### [NEW] `src/modules/users/user.repository.js`
#### [NEW] `src/modules/users/user.routes.js`
#### [NEW] `src/modules/users/user.validator.js`

---

### Fase 3: Módulo de Stories
Migrar categorías, historias, segmentos con audio.

#### [NEW] `src/modules/stories/story.controller.js`
#### [NEW] `src/modules/stories/story.service.js`
#### [NEW] `src/modules/stories/story.repository.js`
#### [NEW] `src/modules/stories/story.routes.js`
#### [NEW] `src/modules/stories/story.validator.js`
#### [NEW] `src/modules/stories/segment.controller.js`
#### [NEW] `src/modules/stories/segment.service.js`
#### [NEW] `src/modules/stories/category.controller.js`

---

### Fase 4: Módulo de Progreso
Migrar el tracking de progreso del usuario.

#### [NEW] `src/modules/progress/progress.controller.js`
#### [NEW] `src/modules/progress/progress.service.js`
#### [NEW] `src/modules/progress/progress.repository.js`
#### [NEW] `src/modules/progress/progress.routes.js`

---

### Fase 5: Módulo de Suscripciones
Migrar planes, suscripciones y su historial.

#### [NEW] `src/modules/subscriptions/subscription.controller.js`
#### [NEW] `src/modules/subscriptions/subscription.service.js`
#### [NEW] `src/modules/subscriptions/subscription.repository.js`
#### [NEW] `src/modules/subscriptions/subscription.routes.js`
#### [NEW] `src/modules/subscriptions/plan.controller.js`

---

### Fase 6: Middlewares Compartidos y Guards
Migrar permisos personalizados de Django.

#### [NEW] `src/shared/middlewares/authGuard.js` — Equivalente a `IsAuthenticated`
#### [NEW] `src/shared/middlewares/subscriptionGuard.js` — Equivalente a `CanAccessStory` y `CanPlayAudio`
#### [NEW] `src/shared/utils/pagination.js` — Paginación estándar
#### [NEW] `src/shared/utils/response.js` — Respuestas consistentes

---

## Verification Plan

### Por cada fase:
- Probar endpoints con `curl` o Postman/Thunder Client
- Verificar que las respuestas JSON coincidan con el formato del backend Django
- Validar autenticación JWT funcional
- Confirmar conexión a base de datos

### Al finalizar:
- Comparar los endpoints del API Django vs API Node lado a lado
- Probar el frontend React existente apuntando al nuevo backend
