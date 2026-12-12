# Plan de Monetización, Suscripciones y Pagos con Gumroad — SimpleEnglish

> **Fecha:** 2026-12-12  
> **Estado:** Implementado en backend (`storylearn-api`), NeonDB y frontend (`stories_english_frontend`) — listo para conectar credenciales de Gumroad  
> **Pasarela elegida:** Gumroad (Merchant of Record) → Retiro vía Meru / Airtm / Banco  
> **Costo fijo mensual:** \$0 USD

---

## 1. Diagnóstico Actual de tu Base de Datos y Backend

Tras auditar el esquema en `prisma/schema.prisma`, el código de `storylearn-api` y los datos reales actuales en **NeonDB**, encontramos lo siguiente:

### Estado actual de los datos en producción
* **Historias publicadas:** **39 historias en total**
  * `A1`: 25 libres (`isLocked: false`), 0 bloqueadas
  * `A2`: 9 libres (`isLocked: false`), **1 bloqueada** (`isLocked: true`)
  * `B1`: 4 libres (`isLocked: false`), 0 bloqueadas
  * *Nota:* Antes de anunciar el lanzamiento Pro, conviene bloquear ~29–30 historias desde `admin-storylearn` y dejar **8–10 historias gratis** (ej. 6 A1 + 2 A2 + 1 B1) como gancho real de prueba.
* **Planes actuales en la tabla `plans`:**
  * `id: 1` → `free` (\$0, 0 días, `hasUnlimitedStories: false`)
  * `id: 2` → `pro` (\$9.99, 30 días, `hasUnlimitedStories: true`)
  * `id: 3` → `premium` (\$19.99, 30 días, `hasUnlimitedStories: true`, `hasAiConversation: true`)
* **Suscripciones activas actuales:** 1 suscripción manual de cortesía (`userId: 2`, `planId: 3`, vence `2027-08-31`). **Toda migración preservará este registro sin afectarlo.**

### 4 Hallazgos Técnicos Críticos que Debemos Corregir Antes de Cobrar

| # | Archivo / Módulo | Problema Detectado | Solución Obligatoria |
|---|---|---|---|
| **1** | `src/modules/subscriptions/subscription.routes.ts` | **Hueco de seguridad crítico:** `POST /api/subscriptions/create-subscription` y `/renew` están abiertos a cualquier usuario logueado. Alguien podría enviarse `plan_id: 2` desde DevTools y obtener Pro gratis. | **Deshabilitar/eliminar** la auto-activación directa del cliente. Solo el **Webhook verificado de Gumroad** y el **panel Admin** podrán otorgar Pro. |
| **2** | `src/modules/subscriptions/subscription.service.ts` | `POST /api/subscriptions/cancel` solo pone `isActive = false` en Postgres **sin cancelar el cobro en Gumroad**. El usuario perdería acceso inmediato pero Gumroad le seguiría cobrando el próximo mes. | Reemplazar por flujo real de gestión/cancelación en Gumroad + webhooks (`cancellation` mantiene acceso hasta `endDate`; `subscription_ended` corta el acceso al vencer). |
| **3** | `src/modules/stories/story.service.ts` | `checkSubscription()` no revisa `user.isStaff / isSuperuser`, y tampoco verifica que el plan asignado tenga `hasUnlimitedStories = true` (un registro con plan `free` activo pasaría como Pro). | Centralizar un helper único `hasProAccess(user)` que valide: **(a)** `isStaff \|\| isSuperuser`, o **(b)** suscripción activa, vigente (`endDate === null \|\| endDate > now`) y plan con `hasUnlimitedStories === true`. |
| **4** | `src/app.ts` | Express solo tiene `Express.json()`, pero **Gumroad Ping envía `application/x-www-form-urlencoded`**. Sin parser urlencoded + rawBody el webhook llegaría vacío. | Añadir `Express.urlencoded({ extended: true })` y capturar `rawBody` en la ruta `/api/webhooks/gumroad` para verificar firma HMAC (`X-Gumroad-Signature`). |

---

## 2. Estrategia de Precios y Análisis Real de Comisiones (Gumroad)

Gumroad cobra **\$0/mes fijos**, actúa como *Merchant of Record* (se encarga de impuestos globales IVA/VAT) y cobra **10% + \$0.50 USD** por venta directa (más ~2.9%–3.5% de procesamiento de tarjeta/PayPal).

> [!IMPORTANT]
> **Ojo con el costo fijo de \$0.50 USD por cobro:** en montos muy bajos (como \$2.99/mes), los cargos fijos se comen casi el 30% de cada venta. En cambio, en un **plan anual**, el costo fijo de \$0.50 se paga **una sola vez al año** y te entra liquidez inmediata el día 1.

### Comparativa matemática estimada (venta directa desde tu link)

| Plan | Precio al usuario | Equivalente mensual | Comisión aprox. Gumroad + tarjeta | **Neto aproximado para ti** | Margen neto |
|---|---:|---:|---:|---:|---:|
| Mensual barato (no recomendado) | \$2.99 / mes | \$2.99 | ~\$0.89 | **~\$2.10** | ~70% |
| **Mensual Lanzamiento (cupón)** | **\$3.99 / mes** | \$3.99 | ~\$1.03 | **~\$2.96** | ~74% |
| **Pro Mensual (precio regular)** | **\$4.99 / mes** | \$4.99 | ~\$1.16 | **~\$3.83** | ~77% |
| **Pro Anual Fundador (estrella)** | **\$29.99 / año** | **\$2.50 / mes** | ~\$4.40 | **~\$25.59 de golpe** | **~85%** |

### Estructura de Planes Recomendada para Lanzar

Mantén la oferta **sencilla y enfocada (exactamente 2 opciones de pago, sin botón de donaciones)** para evitar canibalizar suscripciones anuales con donaciones pequeñas y proteger márgenes frente al fee fijo de \$0.50:

1. **Plan Gratuito (`free` — \$0)**
   * 8 a 10 historias seleccionadas (A1, A2 y 1 muestra B1).
   * Clips (modo vertical) de historias gratuitas, Práctica (mini-juego), Shadowing y cálculo de Rango CEFR.
2. **SimpleEnglish Pro Mensual (`pro_monthly` — \$4.99 USD / mes)**
   * Acceso ilimitado a las 39 historias actuales + todas las nuevas historias semanales (A1, A2, B1).
   * Todas las rutas progresivas y clips de toda la biblioteca.
3. **SimpleEnglish Pro Anual — Oferta Fundador (`pro_yearly` — \$29.99 USD / año)** ⭐ *(Opción destacada "Ahorra 50%")*
   * Mismo acceso Pro ilimitado por 365 días (le sale a **\$2.50/mes** al estudiante).
   * **Por qué te conviene muchísimo:** solo **8 a 10 clientes anuales = ~\$205–\$255 USD líquidos** en tu cuenta ese mismo mes (superando rápido el mínimo de retiro de Gumroad sin esperar 7 meses ni sufrir cancelaciones al mes 2).
   * Cuando la biblioteca crezca a 80+ historias, podrás subir el anual a \$39.99/año para nuevos usuarios mientras los fundadores mantienen su precio.

---

## 3. Acceso Pro Gratis de por Vida para Ti (Dueño) y Cortesías

Para que tú uses tu propia app **sin pagar nunca** (y puedas dar acceso gratis a familia, testers o influencers), implementaremos **dos mecanismos limpios e independientes**:

1. **Acceso automático por rol (`isStaff` o `isSuperuser`):**
   * En el backend (`hasProAccess(user)`), si `user.isStaff === true || user.isSuperuser === true`, la API responde siempre con acceso Pro completo (`isPro: true`, `proReason: 'staff'`).
   * No requiere tarjeta, no caduca y no aparece botón de pago ni de cancelación de Gumroad.
2. **Suscripción de cortesía manual (`provider: 'manual'`):**
   * Desde tu panel `admin-storylearn` podrás asignar un plan Pro a cualquier usuario normal (por ejemplo tu propia cuenta de pruebas de alumno o un amigo) con `provider = 'manual'` y `endDate = null` (vitalicio) o por X días (ej. 30 días de regalo).
   * El usuario de cortesía verá `"Plan Pro · Acceso Cortesía"` en su perfil sin botón de cancelación de Gumroad.

---

## 4. Cómo Funcionará el Botón "Cancelar / Gestionar Suscripción"

> [!NOTE]
> **Regla importante de Gumroad:** Por seguridad financiera del comprador, Gumroad **no ofrece** un endpoint para que un servidor externo cancele directamente un cobro con un clic de API. La cancelación real siempre se ejecuta desde el **portal oficial de gestión de membresía de Gumroad**.

### Experiencia de usuario clara, transparente y sin sorpresas (tipo Netflix/Spotify)

1. **Botón visible en `/profile` → pestaña `Suscripción`:**
   * Si el usuario tiene suscripción activa de Gumroad (`provider === 'gumroad'` y `autoRenew === true`), mostramos un botón claro: **"Gestionar o cancelar suscripción"**.
   * Al hacer clic, abrimos un modal breve de confirmación transparente que explica:
     * *"Serás redirigido al portal seguro de Gumroad para cancelar la renovación automática o cambiar tu tarjeta."*
     * *"Si cancelas hoy, **no pierdes tu acceso de inmediato**: seguirás siendo Pro hasta el [fecha de `endDate`]."*
   * El botón redirige a `manageUrl` (guardado en BD si Gumroad lo envía, o fallback directo a `https://app.gumroad.com/library` + nota del enlace *"Manage membership"* en su recibo de correo).
2. **Sincronización automática vía Webhooks (Resource Subscriptions de Gumroad):**
   * **`sale` (Compra inicial o renovación exitosa):**
     * Activa `isActive = true`, `autoRenew = true`, `status = 'active'`, extiende `endDate` (+30 días si `monthly`, +365 días si `yearly`), guarda `providerSubscriptionId` y registra el pago en `subscription_history`.
     * Envía correo de bienvenida Pro vía **Resend**.
   * **`cancellation` (`subscription_cancelled` — el usuario canceló en Gumroad):**
     * Cambia `autoRenew = false`, `status = 'cancelled'`, guarda `cancelledAt = now()`.
     * **Mantiene `isActive = true` hasta `endDate`!** El usuario ve en su perfil: *"Renovación cancelada · Conservas tu acceso Pro hasta el XX/XX/XXXX"*.
   * **`subscription_restarted` (el usuario se arrepintió y reactivó):**
     * Restaura `autoRenew = true`, `status = 'active'`, `cancelledAt = null`.
   * **`subscription_ended` (terminó el periodo pagado sin renovar) o `refund` (reembolso):**
     * Cambia `isActive = false`, `autoRenew = false`, `status = 'expired'` (o `'refunded'`) y registra el evento en `subscription_history`. El usuario regresa automáticamente al plan gratuito sin perder su progreso, XP ni rango CEFR.

---

## 5. Cambios Propuestos en la Base de Datos (`prisma/schema.prisma`)

Todos los campos nuevos serán **opcionales o con valores por defecto**, garantizando una migración **100% no destructiva** en NeonDB.

### A) Modelo `Plan` (actualizaciones sugeridas)
```prisma
model Plan {
  id                  Int      @id @default(autoincrement())
  name                String   @unique // "free", "pro_monthly", "pro_yearly", "pro", "premium"
  displayName         String?  @map("display_name") // "SimpleEnglish Pro (Mensual)"
  price               Decimal  @db.Decimal(10, 2)
  durationDays        Int      @map("duration_days") // 0, 30, 365
  billingInterval     String   @default("monthly") @map("billing_interval") // "free" | "monthly" | "yearly" | "lifetime"
  hasUnlimitedStories Boolean  @default(false) @map("has_unlimited_stories")
  hasAiConversation   Boolean  @default(false) @map("has_ai_conversation")
  maxStoriesPerMonth  Int?     @map("max_stories_per_month")
  description         String?
  isPublic            Boolean  @default(true) @map("is_public") // Ocultar planes legacy/internos en la UI de compra
  checkoutUrl         String?  @map("checkout_url") // Link de Gumroad del plan
  providerProductId   String?  @map("provider_product_id") // product_id / product_permalink de Gumroad
  providerRecurrence  String?  @map("provider_recurrence") // "monthly" | "yearly"
  createdAt           DateTime @default(now()) @map("created_at")

  subscriptions       Subscription[]
  subscriptionHistory SubscriptionHistory[]

  @@map("plans")
}
```

### B) Modelo `Subscription` (actualizaciones sugeridas)
```prisma
model Subscription {
  id                     Int       @id @default(autoincrement())
  userId                 Int       @unique @map("user_id")
  user                   User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  planId                 Int?      @map("plan_id")
  plan                   Plan?     @relation(fields: [planId], references: [id], onDelete: SetNull)
  startDate              DateTime  @default(now()) @map("start_date")
  endDate                DateTime? @map("end_date") // null = vitalicia / sin vencimiento
  renewedAt              DateTime? @map("renewed_at")
  cancelledAt            DateTime? @map("cancelled_at")
  isActive               Boolean   @default(true) @map("is_active")
  autoRenew              Boolean   @default(true) @map("auto_renew")
  status                 String    @default("active") // "active" | "cancelled" | "expired" | "refunded"
  provider               String    @default("manual") // "manual" | "gumroad"
  paymentId              String?   @map("payment_id") // último sale_id
  providerSubscriptionId String?   @unique @map("provider_subscription_id") // subscription_id de Gumroad
  providerEmail          String?   @map("provider_email") // correo usado al pagar en Gumroad
  manageUrl              String?   @map("manage_url") // enlace de gestión si aplica
  createdAt              DateTime  @default(now()) @map("created_at")
  updatedAt              DateTime  @updatedAt @map("updated_at")

  @@map("subscriptions")
}
```

### C) Modelo `SubscriptionHistory` (auditoría e idempotencia)
```prisma
model SubscriptionHistory {
  id              Int       @id @default(autoincrement())
  userId          Int       @map("user_id")
  user            User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  planId          Int?      @map("plan_id")
  plan            Plan?     @relation(fields: [planId], references: [id], onDelete: SetNull)
  action          String    // "activated" | "renewed" | "cancelled" | "restarted" | "expired" | "refunded" | "manual_grant"
  provider        String?   @default("manual") // "manual" | "gumroad"
  providerEventId String?   @unique @map("provider_event_id") // evita procesar 2 veces el mismo ping (ej. "sale:<sale_id>")
  startDate       DateTime  @default(now()) @map("start_date")
  endDate         DateTime? @map("end_date")
  amountPaid      Decimal?  @map("amount_paid") @db.Decimal(10, 2)
  currency        String?   @default("USD")
  rawPayload      Json?     @map("raw_payload") // respaldo del webhook para soporte/reclamos
  createdAt       DateTime  @default(now()) @map("created_at")

  @@map("subscription_history")
}
```

---

## 6. Arquitectura del Flujo de Pago (Cómo Vinculamos el Usuario Exacto)

El error más común al integrar Gumroad es cuando un usuario se registró en tu app con `juan@gmail.com` pero paga en Gumroad con `juan.trabajo@outlook.com`. Lo evitaremos de raíz así:

```mermaid
sequenceDiagram
    actor U as Estudiante en SimpleEnglish
    participant FE as Frontend (english.codigosimple.dev)
    participant GR as Checkout Gumroad
    participant API as storylearn-api (/api/webhooks/gumroad)
    participant DB as NeonDB (Postgres)

    U->>FE: Clic en "Hazte Pro (Anual o Mensual)"
    FE->>GR: Redirige a gumroad.com/l/simpleenglish-pro?email=U.email&user_id=U.id&wanted=true
    U->>GR: Paga con Tarjeta / PayPal
    GR-->>API: POST x-www-form-urlencoded (Ping + firma X-Gumroad-Signature)
    API->>API: Verifica firma + seller_id + deduplica (providerEventId)
    API->>DB: Busca usuario por url_params.user_id (fallback: email)
    API->>DB: Upsert Subscription (isActive=true, provider='gumroad') + Insert SubscriptionHistory
    API-->>GR: 200 OK (< 1 segundo)
    U->>FE: Regresa a /profile?upgraded=1 (auto-refresca perfil)
    FE->>U: Muestra badge "SimpleEnglish Pro Activo" y desbloquea las 39 historias
```

---

## 7. Guía Paso a Paso de lo que Debes Configurar en Gumroad

Mientras preparas tu cuenta en Gumroad, esto es exactamente lo que necesitarás crear ahí:

1. **Payouts (Retiros):**
   * En *Settings → Payments*, conecta tu cuenta receptora en USD (**Meru** vía ACH en EE. UU., o tu cuenta bancaria si Gumroad te habilita depósito directo en Bolivia).
2. **Producto 1 (Suscripción Principal):**
   * Tipo: **Membership**
   * Nombre: `SimpleEnglish Pro`
   * URL personalizada (permalink): `simpleenglish-pro`
   * Frecuencias de cobro dentro del mismo producto (o 2 tiers):
     * **Monthly:** `\$4.99` / mes
     * **Yearly:** `\$29.99` / año *(Oferta Fundador)*
   * **Redirect URL post-compra** (opcional en Content/Settings): `https://english.codigosimple.dev/profile?tab=subscription&payment=success`
   * **Cupón de lanzamiento (opcional):** Código `FUNDADOR` → 20% OFF en el mensual (`\$3.99/mes`), limitado a 50 usos.
3. **Producto 2 (Opcional — Donaciones):**
   * Tipo: **Digital Product / Tip** ("Apoya a SimpleEnglish")
   * Precio: `\$3+` (*Allow customers to pay what they want*).
4. **Credenciales para el Backend (`storylearn-api/.env`):**
   * `GUMROAD_SELLER_ID` (para validar que el webhook viene de tu tienda).
   * `GUMROAD_ACCESS_TOKEN` (generado en *Settings → Advanced → Applications*, necesario para registrar las *Resource Subscriptions* de `sale`, `refund`, `cancellation`, `subscription_ended`, `subscription_restarted` y consultar ventas si hace falta).
   * `GUMROAD_WEBHOOK_SECRET` (si activas *Ping Signing* en *Settings → Advanced*).
   * **Ping URL:** `https://apistories.codigosimple.dev/api/webhooks/gumroad`

---

## 8. Hoja de Ruta de Implementación Técnica

Una vez apruebes los precios y este diseño, ejecutaremos la implementación en 4 pasos ordenados:

- [x] **Paso 1 — Base de Datos y Seguridad (`storylearn-api`):**
  - Migración Prisma `20261212172000_add_gumroad_subscription_fields` aplicada en NeonDB.
  - Planes `pro_monthly` (\$4.99) y `pro_yearly` (\$29.99) sincronizados; planes legacy (`pro`, `premium`) ocultados con `isPublic: false` sin tocar al usuario `id: 2`.
  - Cerrado el hueco de seguridad de `POST /api/subscriptions/create-subscription` y `/renew`.
  - Helper centralizado `evaluateProAccess()` con bypass automático para `isStaff / isSuperuser`.
- [x] **Paso 2 — Integración Gumroad Webhooks (`storylearn-api`):**
  - Agregado `Express.urlencoded` + captura de `rawBody` + verificación HMAC `X-Gumroad-Signature` y `seller_id`.
  - Implementado `POST /api/webhooks/gumroad` con resolución `url_params.user_id` → `providerSubscriptionId` → `email` e idempotencia en `SubscriptionHistory`.
  - Creado script `scripts/register-gumroad-webhooks.ts` para registrar automáticamente las *Resource Subscriptions* en Gumroad API.
  - Correo automático de bienvenida "SimpleEnglish Pro" vía Resend.
- [x] **Paso 3 — Experiencia Comercial y Paywall (`stories_english_frontend`):**
  - Pestaña `Suscripción` en `/profile` enfocada exclusivamente en **Pro Mensual (\$4.99)** y **Pro Anual Fundador (\$29.99)** (sin donaciones), estado Staff/Cortesía/Activa/Cancelada, y modal + botón **"Gestionar o cancelar suscripción"**.
  - Paywall de historias y rutas bloqueadas conectado directo a `/profile?tab=subscription`.
- [ ] **Paso 4 — Credenciales, Pruebas Reales y Lanzamiento:**
  - Cargar las variables `GUMROAD_*` en `.env` (local y Hostinger) y correr `npx tsx scripts/register-gumroad-webhooks.ts`.
  - Probar el ciclo completo con **Test Purchase** de Gumroad.
  - Marcar ~29–30 historias como `isLocked: true` desde `admin-storylearn` y lanzar en producción.
