# 📖 Guía de Endpoints Admin: Carga de Historias, Segmentos y Audios — StoryLearn API

Esta documentación describe en detalle cómo funciona el flujo administrativo de carga de historias, diálogos (segmentos), avatares, lados/posiciones, y la consulta y reutilización de audios en **StoryLearn API**.

---

## 📌 Tabla de Contenidos
1. [Consideraciones Generales y Autenticación](#-consideraciones-generales-y-autenticaci%C3%B3n)
2. [Conceptos Clave](#-conceptos-clave)
   - [1. Audio 0 = Título de la Historia](#1-audio-0--t%C3%ADtulo-de-la-historia)
   - [2. Avatares y Lados (`position`)](#2-avatares-y-lados-position)
   - [3. Reutilización de Audios (Cloudflare R2)](#3-reutilizaci%C3%B3n-de-audios-cloudflare-r2)
3. [Flujo Paso a Paso para Cargar una Historia](#-flujo-paso-a-paso-para-cargar-una-historia)
4. [Referencia de Endpoints](#-referencia-de-endpoints)
   - [Obtener Avatares disponibles](#endpoint-1-obtener-avatares)
   - [Buscador Global de Segmentos y Audios por Avatar](#endpoint-2-buscador-global-de-segmentos-y-audios) ⭐ *Crucial para Automatizaciones*
   - [Crear la Historia (Contenedor)](#endpoint-3-crear-la-historia)
   - [Crear Segmento: Modo Upload (Nuevo Audio)](#endpoint-4a-crear-segmento-con-subida-de-audio)
   - [Crear Segmento: Modo Reutilización (Audio Existente)](#endpoint-4b-crear-segmento-reutilizando-audio)
   - [Obtener Historia con Segmentos](#endpoint-5-ver-historia-completa-con-segmentos)
   - [Editar Segmento](#endpoint-6-editar-segmento)
   - [Eliminar Segmento](#endpoint-7-eliminar-segmento)
5. [Ejemplo Completo en Código para Automatización (JavaScript / Fetch)](#-ejemplo-completo-en-c%C3%B3digo-para-automatizaci%C3%B3n-javascript--fetch)

---

## 🔐 Consideraciones Generales y Autenticación

- **Base URL:**
  - Producción: `https://apistories.codigosimple.dev/api/admin`
  - Desarrollo local: `http://localhost:3000/api/admin`
- **Header Requerido:**
  ```http
  Authorization: Bearer <jwt_token>
  ```
- **Permisos:** El usuario debe tener rol administrativo (`is_staff: true` o `is_superuser: true`).
- **Formato de Respuestas de Éxito:**
  ```json
  { "status": "success", "<data>": { ... } }
  ```
- **Formato de Respuestas de Error:**
  ```json
  { "status": "error", "message": "Mensaje descriptivo del error" }
  ```

---

## 💡 Conceptos Clave

### 1. Audio 0 = Título de la Historia

En el modelo de datos de StoryLearn, cada historia se compone de una secuencia de **segmentos** ordenados por el campo `order`:

- **Segmento `order = 0` (Audio 0):** Corresponde al **Título y Portada Sonora** de la historia.
  - El `englishText` contiene el título en inglés.
  - El `spanishTranslation` contiene la traducción del título al español.
  - El audio asociado reproduce la pronunciación del título (narrador o presentación).
  - Habitualmente se configura con `position: "left"` y un avatar de narrador.
- **Segmentos `order >= 1`:** Corresponden a los globos de diálogo sucesivos de la conversación entre los personajes.
- **Auto-ordenamiento:** Si al crear un segmento no envías el campo `order`, el backend calculará automáticamente el siguiente valor:
  - Si la historia no tiene segmentos, le asignará `order: 0` (el título).
  - Si ya existen segmentos, asignará `max(order) + 1`.

---

### 2. Avatares y Lados (`position`)

Cada segmento representa una intervención en la interfaz interactiva tipo chat/cómic de la app:

| Campo | Tipo | Valores permitidos | Descripción |
|---|---|---|---|
| `position` | string | `"left"` \| `"right"` | Lado de la pantalla donde se renderiza la burbuja |
| `avatarId` | number | ID numérico de avatar | Personaje que habla en este segmento |

#### Comportamiento visual de los lados:
- **`"left"` (Izquierda):** Interlocutor, interlocutora o narrador (ej. dependiente de una tienda, camarero, profesor, guía).
- **`"right"` (Derecha):** El usuario aprendiz o el protagonista principal de la historia.

Para asociar avatares, primero debes consultar la lista de avatares disponibles en `GET /api/admin/avatars` para obtener sus respectivos `id`.

---

### 3. Reutilización de Audios (Cloudflare R2)

StoryLearn almacena los archivos multimedia en **Cloudflare R2**. La API ofrece dos formas de asignar audio a un segmento:

1. **Subida directa (Upload):** Se envía un binario `.mp3`/`.wav` mediante `multipart/form-data` en el campo `audio_file`. El servidor lo sube al bucket R2 y guarda la ruta.
2. **Reutilización de audio existente:** Se envía un JSON estándar con el campo `audioUrl` (o `audioFile`) con la URL completa o la clave relativa del audio ya subido.

#### ¿Cómo funciona la reutilización internamente?
En el backend (`admin.story.service.ts`), la función `resolveAudioFile`:
- Detecta si se envió una URL pública de R2 (ej. `https://pub-xxx.r2.dev/audio/stories/1725381234_hello.mp3`).
- Extrae la clave interna (`audio/stories/1725381234_hello.mp3`).
- Asocia esa misma clave al nuevo segmento **sin duplicar el archivo físico en el storage**.

#### Ventajas:
- **Ahorro de almacenamiento y cuota:** Audios frecuentes como saludos (*"Hello!"*, *"Hi there!"*), afirmaciones (*"Yes, please!"*), despedidas (*"Goodbye!"*) o silencios se suben una sola vez y se pueden reutilizar en múltiples historias o segmentos.
- **Velocidad en pipelines automáticos:** Crear un segmento reutilizando audio toma milisegundos y evita llamadas costosas a APIs de Text-to-Speech (como ElevenLabs u OpenAI TTS).

---

## 🚀 Flujo Paso a Paso para Cargar una Historia (Con Automatización)

```mermaid
sequenceDiagram
    autonumber
    actor Script as Pipeline / Script Automático
    participant API as StoryLearn API
    participant TTS as Servicio TTS / Archivo Local
    participant R2 as Cloudflare R2

    Script->>API: GET /api/admin/avatars
    API-->>Script: Lista de avatares (Sofia: 1, Lucas: 2)

    Script->>API: POST /api/admin/stories (title, level...)
    API-->>Script: Historia creada (story.id = 42)

    Note over Script,API: Audio 0 = Título
    Script->>API: POST /api/admin/stories/42/segments (order=0, audio_file)
    API->>R2: Sube audio del título
    API-->>Script: Segmento #0 creado

    Note over Script,API: Consulta previa para Diálogo 1
    Script->>API: GET /api/admin/segments?avatarId=1&exactText="Good morning!"
    alt El avatar ya tiene grabado ese diálogo
        API-->>Script: Devuelve segmento existente con audioFile URL
        Script->>API: POST /api/admin/stories/42/segments (order=1, audioUrl=url_existente)
        API-->>Script: Segmento #1 creado instantáneamente (Reutilizado)
    else No existe audio previo para ese avatar
        Script->>TTS: Generar audio con voz del avatar
        Script->>API: POST /api/admin/stories/42/segments (order=1, audio_file=nuevo_archivo)
        API->>R2: Sube audio nuevo
        API-->>Script: Segmento #1 creado
    end
```

---

## 📡 Referencia de Endpoints

### Endpoint 1: Obtener Avatares
Obtiene la lista de avatares para conocer los `avatarId` disponibles.

```http
GET /api/admin/avatars
Authorization: Bearer <token>
```

**Respuesta exitosa (`200 OK`):**
```json
{
  "status": "success",
  "avatars": [
    {
      "id": 1,
      "name": "Sofia",
      "description": "Store clerk / Assistant",
      "voiceId": "JBFqnCBsd6RMkjVDRZzb"
    },
    {
      "id": 2,
      "name": "Lucas",
      "description": "Tourist / Student",
      "voiceId": null
    }
  ]
}
```

---

### Endpoint 2: Buscador Global de Segmentos y Audios
> ⭐ **Endpoint esencial para automatización:** Permite consultar en **todas las historias del sistema** si un avatar ya tiene grabado un diálogo específico, devolviendo la URL directa del audio para reutilizarlo.

```http
GET /api/admin/segments
Authorization: Bearer <token>
```

#### Query Parameters opcionales:
| Parámetro | Tipo | Ejemplo | Descripción |
|---|---|---|---|
| `avatarId` | number | `1` | Filtra únicamente por el avatar indicado |
| `exactText` | string | `Good morning!` | Búsqueda exacta (case-insensitive) en `englishText` |
| `search` | string | `coffee` | Búsqueda parcial (contiene texto) en inglés o español |
| `storyId` | number | `15` | Filtra segmentos de una historia específica |
| `limit` | number | `20` | Cantidad máxima de resultados (default: 50, máx: 100) |
| `page` | number | `1` | Número de página (default: 1) |

#### Casos de uso típicos:
1. **Comprobar si el Avatar 1 ya grabó un diálogo exacto:**
   ```http
   GET /api/admin/segments?avatarId=1&exactText=Good%20morning!
   ```
2. **Buscar audios de saludos grabados por cualquier personaje:**
   ```http
   GET /api/admin/segments?search=hello
   ```
3. **Ver el repertorio completo de audios de un avatar:**
   ```http
   GET /api/admin/segments?avatarId=2&limit=100
   ```

**Respuesta exitosa (`200 OK`):**
```json
{
  "status": "success",
  "total": 1,
  "page": 1,
  "limit": 50,
  "segments": [
    {
      "id": 45,
      "storyId": 3,
      "order": 1,
      "position": "left",
      "englishText": "Good morning! How can I help you?",
      "spanishTranslation": "¡Buenos días! ¿En qué puedo ayudarte?",
      "audioFile": "https://pub-xxx.r2.dev/audio/stories/1726591234_good_morning.mp3",
      "audio_file": "https://pub-xxx.r2.dev/audio/stories/1726591234_good_morning.mp3",
      "durationSeconds": 3,
      "avatarId": 1,
      "avatar": {
        "id": 1,
        "name": "Sofia",
        "description": "Store clerk / Assistant"
      },
      "story": {
        "id": 3,
        "title": "At the Bakery",
        "level": "A1"
      }
    }
  ]
}
```

---

### Endpoint 3: Crear la Historia
Crea el registro contenedor de la historia.

```http
POST /api/admin/stories
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "At the Coffee Shop",
  "description": "Learn how to order coffee and ask for prices in English.",
  "level": "A1",
  "categoryId": 2,
  "isLocked": false,
  "isActive": true
}
```

#### Parámetros del Body:
| Parámetro | Tipo | Requerido | Descripción |
|---|---|---|---|
| `title` | string | **Sí** | Título de la historia |
| `description` | string | **Sí** | Descripción o resumen pedagógico |
| `level` | string | **Sí** | Nivel CEFR: `"A1"`, `"A2"`, `"B1"`, `"B2"`, etc. |
| `categoryId` | number | No | ID de la categoría a vincular |
| `thumbnail` | string | No | URL o clave de la portada |
| `isLocked` | boolean | No | Si requiere plan de pago (default: `false`) |
| `isActive` | boolean | No | Si está publicada (default: `true`) |
| `durationSeconds` | number | No | Se recalcula automáticamente con los segmentos |

**Respuesta exitosa (`201 Created`):**
```json
{
  "status": "success",
  "story": {
    "id": 15,
    "title": "At the Coffee Shop",
    "description": "Learn how to order coffee and ask for prices in English.",
    "level": "A1",
    "categoryId": 2,
    "durationSeconds": 0,
    "thumbnail": null,
    "isLocked": false,
    "isActive": true,
    "createdAt": "2026-09-17T20:00:00.000Z",
    "updatedAt": "2026-09-17T20:00:00.000Z"
  }
}
```

---

### Endpoint 4A: Crear Segmento con Subida de Audio (Nuevo archivo)
Crea un segmento subiendo un nuevo archivo `.mp3`/`.wav`. Debe enviarse como **`multipart/form-data`**.

```http
POST /api/admin/stories/:id/segments
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

#### Parámetros en Form-Data:
| Clave | Tipo | Requerido | Descripción / Ejemplo |
|---|---|---|---|
| `audio_file` | File | **Sí** | Archivo `.mp3`, `.wav`, `.ogg` o `.m4a` |
| `englishText` | string | **Sí** | Texto en inglés a mostrar |
| `spanishTranslation` | string | **Sí** | Traducción en español |
| `order` | number | No | **`0` para el título**, `1, 2, 3...` para diálogos |
| `position` | string | No | `"left"` (interlocutor) o `"right"` (usuario) |
| `avatarId` | number | No | ID del avatar que dice la frase |
| `durationSeconds` | number | No | Duración en segundos (ej. `3`) |
| `showEnglish` | boolean | No | Visibilidad texto inglés (default: `true`) |
| `showTranslation` | boolean | No | Visibilidad traducción (default: `true`) |
| `showAudioControls` | boolean | No | Mostrar botón de play (default: `true`) |

#### Ejemplo para crear el **Audio 0 (Título)**:
```bash
curl -X POST "https://apistories.codigosimple.dev/api/admin/stories/15/segments" \
  -H "Authorization: Bearer <tu_token>" \
  -F "order=0" \
  -F "position=left" \
  -F "avatarId=1" \
  -F "englishText=At the Coffee Shop" \
  -F "spanishTranslation=En la cafetería" \
  -F "durationSeconds=2" \
  -F "audio_file=@/ruta/local/audio_0_title.mp3"
```

#### Ejemplo para crear el **Segmento 1 (Diálogo Izquierda)**:
```bash
curl -X POST "https://apistories.codigosimple.dev/api/admin/stories/15/segments" \
  -H "Authorization: Bearer <tu_token>" \
  -F "order=1" \
  -F "position=left" \
  -F "avatarId=1" \
  -F "englishText=Good morning! What can I get for you today?" \
  -F "spanishTranslation=¡Buenos días! ¿Qué puedo ofrecerte hoy?" \
  -F "durationSeconds=4" \
  -F "audio_file=@/ruta/local/dialogue_1.mp3"
```

**Respuesta exitosa (`201 Created`):**
```json
{
  "status": "success",
  "segment": {
    "id": 101,
    "storyId": 15,
    "order": 0,
    "position": "left",
    "englishText": "At the Coffee Shop",
    "spanishTranslation": "En la cafetería",
    "audioFile": "https://pub-xxx.r2.dev/audio/stories/1726600000_audio_0_title.mp3",
    "audio_file": "https://pub-xxx.r2.dev/audio/stories/1726600000_audio_0_title.mp3",
    "durationSeconds": 2,
    "avatarId": 1,
    "showEnglish": true,
    "showTranslation": true,
    "showAudioControls": true
  }
}
```

---

### Endpoint 4B: Crear Segmento Reutilizando Audio (Sin subir archivo)
Cuando ya dispones de la URL del audio en Cloudflare R2 (obtenida tras consultar `GET /api/admin/segments`), **no necesitas volver a enviar el archivo binario**. Envía un **`application/json`** con el campo `audioUrl` (o `audioFile`).

```http
POST /api/admin/stories/:id/segments
Authorization: Bearer <token>
Content-Type: application/json

{
  "order": 2,
  "position": "right",
  "avatarId": 2,
  "englishText": "Hello! I would like a cappuccino, please.",
  "spanishTranslation": "¡Hola! Quisiera un capuchino, por favor.",
  "durationSeconds": 3,
  "audioUrl": "https://pub-xxx.r2.dev/audio/stories/1726591234_hello_cappuccino.mp3",
  "showEnglish": true,
  "showTranslation": true,
  "showAudioControls": true
}
```

---

### Endpoint 5: Ver Historia Completa con Segmentos
Consulta la historia y todos sus segmentos en orden ascendente por `order`.

```http
GET /api/admin/stories/:id
Authorization: Bearer <token>
```

---

### Endpoint 6: Editar Segmento
Permite corregir textos, cambiar de lado (`position`), cambiar de avatar, o sustituir el audio (por subida o por URL).

```http
PUT /api/admin/stories/:id/segments/:segId
Authorization: Bearer <token>
Content-Type: application/json
```

---

### Endpoint 7: Eliminar Segmento
Elimina un segmento por su ID. La duración total de la historia se recalculará automáticamente.

```http
DELETE /api/admin/stories/:id/segments/:segId
Authorization: Bearer <token>
```

---

## 💻 Ejemplo Completo en Código para Automatización (JavaScript / Fetch)

A continuación tienes un flujo completo de automatización que:
1. Crea la historia.
2. Sube el **Audio 0 (Título)**.
3. Para cada diálogo, **primero consulta si el avatar ya tiene un audio grabado con ese texto**.
4. Si ya existe, lo reutiliza directamente con `audioUrl` (cero llamadas a TTS y cero subidas).
5. Si no existe, sube el nuevo audio con `multipart/form-data`.

```javascript
const API_BASE = 'https://apistories.codigosimple.dev/api/admin';
const TOKEN = 'TU_JWT_TOKEN_ADMIN';

const headersJson = {
  'Authorization': `Bearer ${TOKEN}`,
  'Content-Type': 'application/json'
};

/**
 * Consulta si un avatar ya tiene grabado un texto exacto en cualquier historia
 */
async function findExistingAudio(avatarId, englishText) {
  const params = new URLSearchParams({
    avatarId: String(avatarId),
    exactText: englishText.trim(),
    limit: '1'
  });

  const res = await fetch(`${API_BASE}/segments?${params}`, {
    headers: { 'Authorization': `Bearer ${TOKEN}` }
  });
  const data = await res.json();

  if (data.status === 'success' && data.segments.length > 0) {
    return data.segments[0].audioFile; // URL de Cloudflare R2
  }
  return null;
}

/**
 * Función principal para automatizar la carga de una historia
 */
async function automateStoryCreation(storyData, titleAudioBlob, dialogues) {
  // 1. Crear historia
  const storyRes = await fetch(`${API_BASE}/stories`, {
    method: 'POST',
    headers: headersJson,
    body: JSON.stringify({
      title: storyData.title,
      description: storyData.description,
      level: storyData.level,
      categoryId: storyData.categoryId,
      isActive: true
    })
  });
  const { story } = await storyRes.json();
  console.log(`[OK] Historia creada: ID #${story.id}`);

  // 2. Subir AUDIO 0 (Título)
  const titleForm = new FormData();
  titleForm.append('order', '0'); // Audio 0 = Título
  titleForm.append('position', 'left');
  if (storyData.narratorAvatarId) {
    titleForm.append('avatarId', String(storyData.narratorAvatarId));
  }
  titleForm.append('englishText', storyData.title);
  titleForm.append('spanishTranslation', storyData.titleSpanish);
  titleForm.append('durationSeconds', String(storyData.titleDuration || 2));
  titleForm.append('audio_file', titleAudioBlob, 'title.mp3');

  await fetch(`${API_BASE}/stories/${story.id}/segments`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${TOKEN}` },
    body: titleForm
  });
  console.log('[OK] Audio 0 (Título) registrado');

  // 3. Procesar diálogos (order: 1, 2, 3...)
  for (let i = 0; i < dialogues.length; i++) {
    const d = dialogues[i];
    const order = i + 1;

    // CONSULTAR SI EL AVATAR YA TIENE ESTE AUDIO
    const existingAudioUrl = await findExistingAudio(d.avatarId, d.englishText);

    if (existingAudioUrl) {
      // REUTILIZACIÓN AUTOMÁTICA: Usamos audioUrl por JSON
      console.log(`[REUTILIZADO] Segmento #${order} usa audio existente de avatar ${d.avatarId}`);
      await fetch(`${API_BASE}/stories/${story.id}/segments`, {
        method: 'POST',
        headers: headersJson,
        body: JSON.stringify({
          order,
          position: d.position, // 'left' o 'right'
          avatarId: d.avatarId,
          englishText: d.englishText,
          spanishTranslation: d.spanishTranslation,
          durationSeconds: d.durationSeconds || 3,
          audioUrl: existingAudioUrl // Reutiliza audio de R2
        })
      });
    } else {
      // SUBIDA NUEVA: Se envía multipart con el archivo generado por TTS
      console.log(`[NUEVO AUDIO] Segmento #${order} subiendo audio para avatar ${d.avatarId}`);
      const segForm = new FormData();
      segForm.append('order', String(order));
      segForm.append('position', d.position);
      segForm.append('avatarId', String(d.avatarId));
      segForm.append('englishText', d.englishText);
      segForm.append('spanishTranslation', d.spanishTranslation);
      segForm.append('durationSeconds', String(d.durationSeconds || 3));
      segForm.append('audio_file', d.audioBlob, `dialogue_${order}.mp3`);

      await fetch(`${API_BASE}/stories/${story.id}/segments`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${TOKEN}` },
        body: segForm
      });
    }
  }

  console.log(`[ÉXITO] Historia #${story.id} completada exitosamente.`);
}
```

---

## 📝 Resumen Rápido

- **Buscador de audios por avatar:** `GET /api/admin/segments?avatarId=1&exactText=Good%20morning`
- **Audio 0:** `order: 0` representa el título de la historia pronunciado.
- **Lados:** `position: "left"` (interlocutor/narrador) y `position: "right"` (usuario/protagonista).
- **Avatares:** Asignados vía `avatarId` de los avatares disponibles en `GET /api/admin/avatars`.
- **Reutilización:** Si `audioUrl` está presente en el JSON, la API asocia el archivo existente al nuevo segmento sin duplicarlo en Cloudflare R2.
