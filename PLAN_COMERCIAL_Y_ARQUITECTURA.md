# 🚀 Plan Maestro Comercial & Técnico: StoryLearn SaaS (Coste $0)

Este documento define la hoja de ruta estratégica, arquitectónica y de producto para transformar el MVP actual (**StoryLearn / Stories English**) en una plataforma comercializable de aprendizaje de inglés (niveles **A1 a B1**) mediante suscripción mensual (ej. **\$5 USD/mes**), manteniendo un **coste operativo de \$0** aprovechando la infraestructura existente (Hostinger contratado hasta 2029, Cloudflare R2 Free Tier y servicios serverless gratuitos).

---

## 🏗️ 1. Diagnóstico Actual y Decisiones de Arquitectura

### 1.1. Estado de la Arquitectura
```mermaid
flowchart LR
    subgraph Cliente ["Clientes (Web)"]
        FE["Frontend React (App Estudiantes)"]
        ADM["Admin Panel (Solo Local)"]
    end

    subgraph Hosting ["Infraestructura Actual"]
        API["Backend Node.js + Express 5 + TS\n(Hostinger Node App)"]
        DB[("PostgreSQL (NeonDB)\nEsquema heredado de Django")]
        R2[("Cloudflare R2\nAudios e Imágenes")]
    end

    FE -->|REST API + JWT| API
    ADM -->|REST API /api/admin| API
    API -->|Prisma 7 (@prisma/adapter-pg)| DB
    API -->|AWS SDK S3| R2
```

### 1.2. Decisiones Clave Recomendadas

#### A. ¿Qué hacemos con la Base de Datos? (PostgreSQL en proveedor externo vs. MySQL en Hostinger)
> [!IMPORTANT]
> **Recomendación: Mantener PostgreSQL (NeonDB / Supabase) o migrar a MySQL en Hostinger SOLO tras sanear Prisma.**
> - **Opción 1 (Recomendada para velocidad y escalabilidad): Mantener PostgreSQL en NeonDB (o Supabase Free Tier).**
>   - **Por qué:** Tu código actual ya usa `@prisma/adapter-pg` y resuelve el parseo de `BIGINT` heredado de Django ([src/config/database.ts](file:///home/andoni/Laboratorio/storylearn-api/src/config/database.ts)). Además, PostgreSQL soporta mejor JSON, búsquedas full-text e índices avanzados si luego agregamos ejercicios interactivos o vocabulario. El plan gratuito de NeonDB soporta proyectos comerciales sin problema hasta miles de usuarios activos.
> - **Opción 2 (Todo en Hostinger con MySQL):**
>   - **Pros:** Cero dependencia externa, latencia local entre el Node App de Hostinger y el MySQL del mismo servidor, sin *cold starts* (cuando NeonDB se duerme tras inactividad).
>   - **Contras:** Requiere cambiar el `provider = "mysql"` en [prisma/schema.prisma](file:///home/andoni/Laboratorio/storylearn-api/prisma/schema.prisma), reemplazar `@prisma/adapter-pg` por el driver de MySQL/MariaDB, y hacer un script de volcado de datos (migrando tablas de Postgres a MySQL).
>   - **Veredicto:** Podemos solucionar **primero** el flujo de migraciones de Prisma en PostgreSQL (con *Prisma Baseline*) o, si prefieres eliminar el *cold start* de NeonDB, aprovechamos el saneamiento de Prisma para apuntar a una base de datos limpia en el MySQL de Hostinger y migrar los datos con un script.

#### B. ¿Cómo solucionamos de una vez por todas las Migraciones de Prisma?
El problema actual ocurre porque las tablas fueron creadas por Django (`python manage.py migrate`) y no existe la carpeta `prisma/migrations` ni la tabla `_prisma_migrations` sincronizada.
- **Solución Definitiva (Prisma Introspection + Baseline):**
  1. Ejecutar `npx prisma db pull` (o comparar con `npx prisma migrate diff`) para asegurar que [prisma/schema.prisma](file:///home/andoni/Laboratorio/storylearn-api/prisma/schema.prisma) refleje al 100% los tipos exactos, índices y llaves foráneas reales de la base de datos.
  2. Crear la migración base (`0_init`):
     ```bash
     mkdir -p prisma/migrations/0_init
     npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script > prisma/migrations/0_init/migration.sql
     ```
  3. Marcarla como ya aplicada sin borrar datos:
     ```bash
     npx prisma migrate resolve --applied 0_init
     ```
  4. A partir de ese momento, **nunca más tendrás que tocar SQL a mano**: cualquier campo nuevo (ej. verificación de email, rachas, flashcards) se aplicará con `npx prisma migrate dev` y en producción con `npx prisma migrate deploy`.

#### C. ¿Migrar el Frontend de Vercel a Hostinger?
> [!TIP]
> **Sí, es una decisión excelente.** El plan Hobby (gratuito) de Vercel prohíbe explícitamente el uso comercial (cobrar suscripciones).
- Como tu frontend es una SPA en React (Vite), el build genera archivos estáticos (`HTML/CSS/JS` en su carpeta `dist/`).
- En Hostinger puedes alojarlo en el dominio principal (mientras la API vive en `apistories.tudominio.com`) con coste **\$0 adicional**, configurando un archivo `.htaccess` simple para que el enrutamiento SPA (`react-router-dom`) funcione sin errores 404 al recargar.

#### D. ¿Dejar de subir `dist/` del Backend a GitHub?
- Ya identificaste la causa: Hostinger ejecuta `npm run build:app` o `npm run build`.
- Hemos añadido `"build:app": "prisma generate && tsc"` en [package.json](file:///home/andoni/Laboratorio/storylearn-api/package.json).
- Una vez verifiquemos en el panel de Hostinger que compila automáticamente al hacer deploy desde GitHub, añadiremos `/dist` al [.gitignore](file:///home/andoni/Laboratorio/storylearn-api/.gitignore) y ejecutaremos `git rm -r --cached dist` para limpiar el repositorio.

#### E. ¿Incluir la App de Administración Local en este Workspace?
- **Sí, te recomiendo incluirla en el workspace** (al igual que el repositorio del frontend principal).
- **Ventaja:** Aunque el panel Admin solo lo corras en `localhost` por seguridad y ahorro de despliegue, al tener los 3 proyectos en el mismo workspace (`storylearn-api`, `stories_english_frontend` y `storylearn-admin`), cuando agreguemos nuevos campos en la base de datos (como ejercicios A1-B1, precios de planes, o etiquetas gramaticales), podré actualizar el Backend, el Admin local y el Frontend del estudiante al mismo tiempo sin desincronizaciones.

---

## 🛡️ 2. Fase 1: Seguridad, Versiones y Deuda Técnica (Estado Actual)

1. **Actualización de Node.js por Vulnerabilidades Críticas:**
   - [x] Actualizar [.nvmrc](file:///home/andoni/Laboratorio/storylearn-api/.nvmrc) de `v22.13.1` a `v22.23.4`.
   - [x] Especificar `"engines": { "node": ">=22.23.4" }` y scripts de build robustos en [package.json](file:///home/andoni/Laboratorio/storylearn-api/package.json).
   - [x] Parchear vulnerabilidades críticas y altas reportadas por Hostinger / npm audit (`proxy-addr`, `multer`, `body-parser`, `fast-uri`, `mysql2`, `qs`).
   - [ ] Configurar rate-limit (`express-rate-limit`) y cabeceras (`helmet`) en Express.
2. **Saneamiento de Prisma ORM:**
   - [x] Limpieza de tablas residuales de Django (`django_*`, `auth_group*`, etc.).
   - [x] Normalización de modelos en [prisma/schema.prisma](file:///home/andoni/Laboratorio/storylearn-api/prisma/schema.prisma) (incluyendo `SubscriptionHistory`).
   - [x] Creación y registro de migración base `0_init` ([prisma/migrations/0_init/migration.sql](file:///home/andoni/Laboratorio/storylearn-api/prisma/migrations/0_init/migration.sql)).
   - [x] Verificación de integridad de datos (0 diferencias de schema, todos los registros preservados).
3. **Pipeline y Despliegue en Hostinger:**
   - [x] Configuración de `"postinstall": "prisma generate && tsc"` para compilar en Hostinger sin subir compilados a Git.
   - [x] Eliminación de `dist/` del repositorio Git y actualización de [.gitignore](file:///home/andoni/Laboratorio/storylearn-api/.gitignore).
   - [x] Despliegue exitoso verificado en Hostinger.

---

## 🔐 3. Fase 2: Autenticación Comercial y Verificación de Email (Coste $0)

Para cobrar una suscripción, necesitamos que los usuarios tengan cuentas reales, puedan recuperar su contraseña y no compartan cuentas fácilmente.

1. **Servicio de Email Transaccional Gratuito:**
   - **Opción A:** **SMTP del propio Hostinger** (usando `nodemailer` con una cuenta tipo `no-reply@tudominio.com` incluida gratis en tu plan de Hostinger).
   - **Opción B:** **Resend** (Plan gratuito: 3,000 emails/mes, 100/día, excelente entregabilidad).
2. **Flujos a Implementar en `/api/auth`:**
   - **Verificación de Email:** Al registrarse, enviar un código OTP de 6 dígitos o link con token firmado. Agregar campos `emailVerified: Boolean` y `verificationToken: String?` al modelo `User`.
   - **Recuperación de Contraseña:** Flujo *"Olvidé mi contraseña"* (`POST /api/auth/forgot-password` y `POST /api/auth/reset-password`).
   - **Google OAuth (Inicio de sesión con 1 clic):** Integrar Google Identity Services (100% gratis). Reduce la fricción de registro y el correo ya viene verificado por Google.
   - **Refresh Tokens / Control de Sesiones:** Evitar que una misma cuenta de \$5 sea compartida por 20 personas al mismo tiempo (limitar sesiones activas concurrentes).

---

## 💳 4. Fase 3: Pasarela de Pagos y Suscripciones ($5 USD/mes)

Para operar como SaaS sin costes fijos mensuales (solo pagando comisión por venta realizada):

| Pasarela | Modelo | Ventaja Principal | Disponibilidad LATAM / Global |
|---|---|---|---|
| **Lemon Squeezy** o **Paddle** | *Merchant of Record (MoR)* | Se encargan de impuestos globales (IVA/VAT), aceptan tarjetas y PayPal, no requieren LLC en EE.UU. para empezar. | Excelente para creadores en LATAM vendiendo globalmente. |
| **Stripe** | Pasarela directa | El estándar de oro en SaaS, comisiones más bajas (~2.9% + \$0.30). | Requiere que tu país esté soportado por Stripe o tener LLC (Stripe Atlas). |
| **MercadoPago / PayPal** | Regional / Complemento | Muy conocido en LATAM (pagos en moneda local). | Ideal como método secundario si tu público objetivo es hispanohablante en LATAM. |

### Implementación en Backend (`src/modules/subscriptions`):
- Crear endpoint de **Checkout Session** (`POST /api/subscriptions/checkout`) que devuelve la URL de pago.
- Crear endpoint de **Webhook** (`POST /api/webhooks/payment`) con verificación de firma criptográfica para escuchar eventos:
  - `subscription_created` / `payment_succeeded` -> Activa `Subscription` (`isActive: true`, actualiza `endDate`).
  - `subscription_cancelled` / `payment_failed` -> Revoca acceso premium al vencer el ciclo.
- Activar el middleware `subscriptionGuard` en las historias y rutas bloqueadas (`isLocked: true`).

---

## 🎓 5. Fase 4: Evolución Pedagógica (A1 → A2 → B1)

Actualmente la plataforma ofrece **lectura y escucha de historias por segmentos (diálogos)**. Para que un estudiante pague **\$5/mes y se quede varios meses** (retención), debemos transformar la lectura pasiva en **aprendizaje activo**:

### 5.1. Nuevas Mecánicas Interactivas (Aprovechando tus audios e historias actuales)
1. **Comprensión y Quiz al Final de la Historia (Reading & Listening Quiz):**
   - Agregar 3 a 5 preguntas de opción múltiple al terminar una historia para validar que entendió el contexto antes de marcarla como completada.
2. **Modo "Fill in the Blanks" (Completar el Diálogo / Listening Activo):**
   - Reproducir el audio del segmento ocultando 1 o 2 palabras clave del `englishText` para que el usuario las seleccione o escriba lo que escuchó.
3. **Diccionario Contextual & Banco de Vocabulario (Flashcards SRS):**
   - Permitir hacer clic en palabras clave de la historia para ver su significado/pronunciación y guardarlas en *"Mi Vocabulario"*.
   - Sección de repaso rápido tipo Anki/Duolingo con las palabras guardadas.
4. **Modo Shadowing / Práctica de Pronunciación (Coste $0 para tu servidor):**
   - Usar la **Web Speech API (`SpeechRecognition`)** nativa del navegador Chrome/Edge/Safari (totalmente gratuita, corre en el dispositivo del usuario).
   - El estudiante escucha el segmento (`order: N`), presiona el micrófono, lee la frase en inglés, y el navegador evalúa si pronunció correctamente las palabras del `englishText`.
5. **Progresión Gamificada (A1 → A2 → B1):**
   - **Racha diaria (Streaks):** Contador de días seguidos practicando.
   - **Rutas de Aprendizaje Estructuradas (`LearningPath`):** Ya tienes los modelos `LearningPath`, `LearningPathStory` y `UserLearningPath` en Prisma. Podemos estructurarlos como un mapa progresivo donde completar una ruta otorga un certificado o desbloquea el siguiente nivel.

---

## 🏷️ 6. Ideas de Rebranding Comercial (Cambio de Nombre)

"Storie English" cumple para el MVP, pero para un producto comercial conviene un nombre corto, fácil de pronunciar y con dominio disponible:

- **Enfoque Narrativo / Historias:** *TaleFluent*, *StoryLingo*, *LingoTales*, *Narratify*, *DialogoEnglish*.
- **Enfoque Conversacional / Fluidez:** *SpeakFlow*, *ChatFluent*, *EchoEnglish*, *VocaStory*.

---

## 📋 Próximos Pasos Inmediatos (Para decidir juntos ahora)

1. **Base de Datos:** ¿Prefieres que hagamos el **Baseline de Prisma en tu PostgreSQL actual (NeonDB)** o prefieres que **migremos la base de datos al MySQL de Hostinger** para tener todo centralizado y sin *cold starts*?
2. **Workspaces:** ¿Quieres agregar la carpeta del **Frontend** (`/home/andoni/Projectos/React/stories_english_frontend`) y la carpeta de tu **Admin local** al workspace actual para tener visión completa?
3. **Pasarela de pagos:** ¿Desde qué país vas a operar los cobros (para elegir entre Lemon Squeezy, Stripe o MercadoPago/PayPal)?

