# Arquitectura — Anime Tracker PWA

Web app responsive (PWA) para rastrear estrenos de anime: horarios, próximo episodio,
favoritos, calendario semanal y countdown en vivo. No reproduce video.
Datos obtenidos directamente de la API pública de AniList (GraphQL) desde el cliente.
Sin backend propio.

## Stack

| Rol | Tecnología |
|-----|-----------|
| Framework UI | React 18 + TypeScript |
| Bundler / Dev server | Vite |
| Estilos | Tailwind CSS |
| Fetch + caché de requests | TanStack Query (React Query) |
| Persistencia local | Dexie (IndexedDB) |
| PWA | vite-plugin-pwa (Workbox) |
| API de datos | AniList GraphQL (fetch tipado, sin Apollo) |

---

## 1. Estructura de carpetas

```
anime-tracker/
├── public/
│   ├── favicon.svg
│   └── manifest-icons/          # íconos PWA (192, 512)
├── src/
│   ├── app/                     # raíz de la app
│   │   ├── App.tsx              # layout principal + router
│   │   ├── routes.tsx           # definición de rutas
│   │   └── providers.tsx        # QueryClientProvider, etc.
│   ├── components/              # componentes reutilizables (UI pura)
│   │   ├── anime-card/
│   │   │   └── AnimeCard.tsx
│   │   ├── airing-badge/
│   │   │   └── AiringBadge.tsx
│   │   ├── countdown-timer/
│   │   │   └── CountdownTimer.tsx
│   │   ├── schedule-grid/
│   │   │   └── ScheduleGrid.tsx
│   │   └── ui/                  # primitivos: Button, Skeleton, ErrorBanner
│   │       ├── Button.tsx
│   │       ├── Skeleton.tsx
│   │       └── ErrorBanner.tsx
│   ├── features/                # módulos por dominio (vista + lógica acoplada)
│   │   ├── home/
│   │   │   └── HomePage.tsx
│   │   ├── schedule/
│   │   │   └── SchedulePage.tsx
│   │   ├── search/
│   │   │   └── SearchPage.tsx
│   │   ├── anime-detail/
│   │   │   └── AnimeDetailPage.tsx
│   │   └── favorites/
│   │       └── FavoritesPage.tsx
│   ├── hooks/                   # hooks reutilizables
│   │   ├── useCountdown.ts
│   │   ├── useLocalTime.ts
│   │   └── useFavorite.ts
│   ├── services/                # capa de datos (fetch a AniList)
│   │   ├── anilistClient.ts     # función base: POST tipado a AniList
│   │   ├── anilistService.ts    # funciones por recurso (getTrending, getSchedule…)
│   │   └── queries/             # strings GraphQL separados por dominio
│   │       ├── trending.graphql.ts
│   │       ├── schedule.graphql.ts
│   │       ├── search.graphql.ts
│   │       └── animeDetail.graphql.ts
│   ├── query/                   # hooks de TanStack Query (1 archivo por recurso)
│   │   ├── useTrending.ts
│   │   ├── useSchedule.ts
│   │   ├── useSearch.ts
│   │   └── useAnimeDetail.ts
│   ├── db/                      # Dexie: esquema + operaciones locales
│   │   ├── db.ts                # instancia de Dexie y definición de tablas
│   │   └── useFavoritesDb.ts    # hook para CRUD de favoritos en IndexedDB
│   ├── types/                   # tipos e interfaces compartidos
│   │   ├── anime.ts             # Anime, AiringEpisode, MediaFormat, etc.
│   │   └── anilistResponses.ts  # tipos de respuesta cruda de AniList
│   ├── lib/                     # utilidades puras (sin React)
│   │   ├── formatTime.ts
│   │   ├── groupByDay.ts
│   │   └── constants.ts
│   ├── main.tsx                 # entry point
│   └── index.css                # Tailwind directives
├── index.html
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
├── package.json
└── ARCHITECTURE.md              # este archivo
```

### Lógica de la organización

| Carpeta | Responsabilidad | Analogía backend |
|---------|----------------|-----------------|
| `services/` | Fetch tipado a AniList. Sin estado React. | Equivale a tu capa de repositorios/clients en Django. |
| `query/` | Hooks de TanStack Query. Manejan caché, loading, error, retry. | Equivale a tus views/viewsets que orquestan el acceso a datos. |
| `db/` | Dexie (IndexedDB). Persistencia local: favoritos, episodios vistos, config. | Tu ORM local — como tener un SQLite embebido en el navegador. |
| `features/` | Páginas completas. Consumen hooks de `query/` y `hooks/`. | Tus templates + views de Django. |
| `components/` | UI pura reutilizable. Reciben props, no hacen fetch. | Tus template tags / includes. |
| `hooks/` | Lógica reutilizable con estado React (countdown, tiempo local). | Mixins de clase / utilidades de vista. |
| `types/` | Interfaces TypeScript. Contratos de datos. | Tus modelos de Django (solo la forma, sin la persistencia). |
| `lib/` | Funciones puras sin React (formateo, agrupación). | Tus `utils.py`. |

---

## 2. Capa de datos AniList: queries, servicios y tipos

### Flujo de datos

```
GraphQL string  →  anilistClient.ts  →  anilistService.ts  →  hook TanStack Query  →  componente
(queries/)          (POST tipado)        (función por recurso)   (query/)               (features/)
```

### 2.1 Queries GraphQL (`services/queries/`)

Cada archivo exporta un string `const` con la query GraphQL. Se usa `.graphql.ts`
(no `.graphql`) para que TypeScript lo importe sin configuración extra.

```ts
// services/queries/trending.graphql.ts

export const TRENDING_QUERY = `
  query Trending($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        hasNextPage
        currentPage
      }
      media(type: ANIME, sort: TRENDING_DESC, status: RELEASING) {
        id
        title { romaji english native }
        coverImage { large color }
        episodes
        nextAiringEpisode { airingAt timeUntilAiring episode }
        genres
        averageScore
        format
      }
    }
  }
`;
```

### 2.2 Tipos TypeScript (`types/`)

Se definen a mano en base a los campos que pedimos en las queries.
No se generan automáticamente (evitamos dependencia de codegen en el MVP).

```ts
// types/anime.ts

export interface Anime {
  id: number;
  title: AnimeTitle;
  coverImage: CoverImage;
  episodes: number | null;
  nextAiringEpisode: AiringEpisode | null;
  genres: string[];
  averageScore: number | null;
  format: MediaFormat;
}

export interface AnimeTitle {
  romaji: string;
  english: string | null;
  native: string | null;
}

export interface CoverImage {
  large: string;
  color: string | null;
}

export interface AiringEpisode {
  airingAt: number;      // Unix timestamp (segundos)
  timeUntilAiring: number; // segundos restantes
  episode: number;
}

export type MediaFormat =
  | "TV" | "TV_SHORT" | "MOVIE" | "SPECIAL"
  | "OVA" | "ONA" | "MUSIC";
```

```ts
// types/anilistResponses.ts

import type { Anime } from "./anime";

export interface PageInfo {
  hasNextPage: boolean;
  currentPage: number;
}

export interface AnilistPageResponse<T> {
  Page: {
    pageInfo: PageInfo;
    media: T[];
  };
}

export interface AnilistResponse<T> {
  data: T;
}
```

### 2.3 Cliente base (`services/anilistClient.ts`)

Una única función genérica que hace POST a AniList. Todo lo demás la usa.

```ts
// services/anilistClient.ts

const ANILIST_URL = "https://graphql.anilist.co";

export async function anilistFetch<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T> {
  const response = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`AniList error: ${response.status}`);
  }

  const json: { data: T } = await response.json();
  return json.data;
}
```

### 2.4 Servicio por recurso (`services/anilistService.ts`)

Funciones que llaman a `anilistFetch` con la query y variables correctas.
Cada una devuelve datos ya tipados.

```ts
// services/anilistService.ts

import { anilistFetch } from "./anilistClient";
import { TRENDING_QUERY } from "./queries/trending.graphql";
import type { AnilistPageResponse } from "../types/anilistResponses";
import type { Anime } from "../types/anime";

export async function getTrending(page = 1, perPage = 20) {
  return anilistFetch<AnilistPageResponse<Anime>>(
    TRENDING_QUERY,
    { page, perPage }
  );
}
```

### 2.5 Hook de TanStack Query (`query/`)

Cada hook envuelve una función del servicio. El componente solo consume el hook.

```ts
// query/useTrending.ts

import { useQuery } from "@tanstack/react-query";
import { getTrending } from "../services/anilistService";

export function useTrending(page = 1) {
  return useQuery({
    queryKey: ["trending", page],
    queryFn: () => getTrending(page),
    staleTime: 5 * 60 * 1000, // 5 min: los trending no cambian cada segundo
  });
}
```

**Uso en un componente:**

```tsx
function HomePage() {
  const { data, isLoading, error } = useTrending();

  if (isLoading) return <Skeleton />;
  if (error) return <ErrorBanner error={error} />;

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {data.Page.media.map((anime) => (
        <AnimeCard key={anime.id} anime={anime} />
      ))}
    </div>
  );
}
```

---

## 3. Ejemplo completo del patrón fetch tipado

Este es el patrón canónico que se repite en toda la app. Cada nuevo recurso
sigue exactamente estos pasos:

```
1. Escribir la query GraphQL   →  services/queries/schedule.graphql.ts
2. Definir/reutilizar tipos    →  types/anime.ts (o tipos nuevos si hace falta)
3. Agregar función al servicio →  services/anilistService.ts
4. Crear hook de TanStack Query →  query/useSchedule.ts
5. Consumir en el componente   →  features/schedule/SchedulePage.tsx
```

**No se necesita más.** No hay store global, no hay reducers, no hay context
de datos. TanStack Query ES el estado del servidor.

---

## 4. Estrategia de caché

### 4.1 TanStack Query — caché de requests HTTP

TanStack Query cachea automáticamente las respuestas de AniList en memoria.

| Recurso | `staleTime` | `gcTime` | Razón |
|---------|-------------|----------|-------|
| Trending | 5 min | 30 min | Cambia lento. Evitamos golpear la API al navegar. |
| Schedule semanal | 10 min | 1 hora | Los horarios no cambian en el día. |
| Búsqueda | 0 (siempre fresco) | 5 min | Cada búsqueda es distinta, pero cacheamos la última. |
| Detalle de anime | 30 min | 1 hora | Datos estables. |
| Airing (próximos episodios) | 1 min | 10 min | Necesita frescura para el countdown. |

**`staleTime`**: cuánto tiempo los datos se consideran "frescos" y no se re-piden.
**`gcTime`** (antes `cacheTime`): cuánto tiempo se mantienen en memoria después
de que ningún componente los use. Piénsalo como el TTL de tu caché Redis,
pero en el navegador.

### 4.2 Dexie (IndexedDB) — persistencia local

Dexie maneja todo lo que debe sobrevivir al cierre del navegador y que no
viene de AniList.

```ts
// db/db.ts

import Dexie, { type Table } from "dexie";

export interface FavoriteEntry {
  animeId: number;
  addedAt: number;       // Date.now()
  title: string;         // copia local para mostrar sin fetch
  coverUrl: string;
}

export interface WatchedEpisode {
  animeId: number;
  episode: number;
  watchedAt: number;
}

export interface UserConfig {
  key: string;           // p. ej. "theme", "language", "timezone"
  value: string;
}

class AnimeTrackerDb extends Dexie {
  favorites!: Table<FavoriteEntry, number>;
  watchedEpisodes!: Table<WatchedEpisode, [number, number]>;
  config!: Table<UserConfig, string>;

  constructor() {
    super("anime-tracker");
    this.version(1).stores({
      favorites: "animeId, addedAt",
      watchedEpisodes: "[animeId+episode], animeId",
      config: "key",
    });
  }
}

export const db = new AnimeTrackerDb();
```

**Analogía backend:** Dexie es tu Django ORM hablando con un SQLite embebido
en el navegador. `favorites` es una tabla con `animeId` como primary key
e `addedAt` como índice secundario. Las queries son similares:
`db.favorites.where("animeId").equals(123)` ≈ `Favorite.objects.filter(anime_id=123)`.

### 4.3 Quién maneja qué

| Dato | Fuente | Caché / Persistencia |
|------|--------|---------------------|
| Trending, schedule, búsqueda, detalle | AniList API | TanStack Query (memoria) |
| Favoritos del usuario | Acción local | Dexie (IndexedDB) |
| Episodios marcados como vistos | Acción local | Dexie (IndexedDB) |
| Preferencias (tema, idioma de títulos) | Acción local | Dexie (IndexedDB) |

---

## 5. Diferenciadores del MVP

### 5.1 Hora local y countdown en vivo

AniList devuelve `airingAt` como Unix timestamp (UTC). La app convierte
a hora local del usuario con `Intl.DateTimeFormat` y el timezone del navegador.

El hook `useCountdown` calcula el tiempo restante y actualiza cada segundo
con `setInterval`. Cuando llega a cero, invalida la query de airing para
refrescar datos.

```
useCountdown(airingAt) → { days, hours, minutes, seconds, isAired }
```

### 5.2 Calendario semanal

La vista `/schedule` muestra los 7 días de la semana con los animes que
emiten cada día, ya convertidos a hora local. Se agrupa con una función
pura `groupByDay(episodes, userTimezone)`.

La navegación permite cambiar de semana. Cada día es una columna (desktop)
o una sección colapsable (móvil).

### 5.3 Badges contextuales

Badges dinámicos que se calculan a partir del countdown:

| Condición | Badge | Color |
|-----------|-------|-------|
| `timeUntilAiring <= 0` (ya emitió) | "Nuevo episodio" | Verde |
| `timeUntilAiring <= 3600` (1 hora) | "Sale en X min" | Rojo/urgente |
| `timeUntilAiring <= 86400` (hoy) | "Sale hoy" | Amarillo |
| Mañana | "Sale mañana" | Azul claro |

Estos badges aparecen en `AnimeCard`, en el detalle y en el calendario.

### 5.4 Favoritos con estado local

El usuario puede marcar animes como favoritos sin necesidad de cuenta.
Se guardan en Dexie. La vista de favoritos muestra solo los marcados,
con su próximo episodio y countdown.

### 5.5 PWA básica

- `vite-plugin-pwa` genera el service worker con Workbox.
- Precaché de assets estáticos (JS, CSS, íconos).
- Runtime caché de imágenes de portada de AniList (strategy: stale-while-revalidate).
- Instalable en móvil (manifest con íconos, nombre, theme color).
- Offline: muestra favoritos guardados en Dexie. Las vistas que dependen de
  AniList muestran un banner "Sin conexión" con los datos cacheados si hay.

---

## 6. Fuera del MVP

Estas funcionalidades **no** se implementan en la primera versión:

| Feature | Razón de exclusión |
|---------|--------------------|
| Push notifications reales | Requiere backend propio para Web Push API. Se puede simular con Notification API local como mejora post-MVP. |
| "Dónde verlo" por país | No hay API pública fiable y universal para esto. Requeriría scraping o integración con múltiples servicios (Crunchyroll, Funimation, etc.). |
| Info de doblaje (latino, castellano, etc.) | AniList no tiene esta info. Requeriría fuente de datos adicional. |
| Sistema de comunidad | Comentarios, reviews, foros — fuera de alcance. No hay backend. |
| Autenticación / sincronización en la nube | Los favoritos son locales (Dexie). Sincronizar entre dispositivos requiere backend + auth. |
| Notificaciones programadas en el SO | Requiere permisos del navegador y lógica de service worker avanzada. Post-MVP. |

---

## 7. Plan de fases con prompts atómicos

Cada prompt es una unidad de trabajo autocontenida. Se ejecutan en orden.
Los prompts de fases posteriores asumen que las fases anteriores están completas.

### Fase 0 — Scaffolding

> **Prompt 0.1:** Inicializa el proyecto con Vite + React + TypeScript.
> Configura Tailwind CSS, agrega las dependencias (TanStack Query, Dexie,
> vite-plugin-pwa, react-router-dom) y crea la estructura de carpetas vacía
> según ARCHITECTURE.md. No crees componentes funcionales todavía, solo
> archivos placeholder con exports vacíos donde haga falta para que compile.

> **Prompt 0.2:** Configura `vite-plugin-pwa` en `vite.config.ts` con un
> manifest básico (nombre "Anime Tracker", theme color, íconos placeholder).
> Configura Workbox para precaché de assets estáticos y runtime caché de
> imágenes con stale-while-revalidate.

### Fase 1 — Capa de datos

> **Prompt 1.1:** Crea `services/anilistClient.ts` con la función `anilistFetch<T>`
> genérica según el patrón del ARCHITECTURE.md. Incluye manejo de errores HTTP
> y tipado de la respuesta.

> **Prompt 1.2:** Crea los tipos TypeScript en `types/anime.ts` y
> `types/anilistResponses.ts` según el ARCHITECTURE.md. Cubre los tipos
> `Anime`, `AnimeTitle`, `CoverImage`, `AiringEpisode`, `MediaFormat`,
> `PageInfo` y `AnilistPageResponse<T>`.

> **Prompt 1.3:** Crea la query GraphQL `TRENDING_QUERY` en
> `services/queries/trending.graphql.ts` y la función `getTrending` en
> `services/anilistService.ts`. Luego crea el hook `useTrending` en
> `query/useTrending.ts` con `staleTime` de 5 minutos.

> **Prompt 1.4:** Crea la query `SCHEDULE_QUERY` en
> `services/queries/schedule.graphql.ts` que pida los animes que emiten
> en un rango de timestamps (usa `airingAt_greater` y `airingAt_lesser`).
> Agrega `getSchedule` al servicio y crea `useSchedule` con `staleTime`
> de 10 minutos.

> **Prompt 1.5:** Crea la query `SEARCH_QUERY` en
> `services/queries/search.graphql.ts` con parámetro de búsqueda por texto.
> Agrega `searchAnime` al servicio y crea `useSearch` con `staleTime` 0
> y `enabled` controlado (no busca con query vacía).

> **Prompt 1.6:** Crea la query `ANIME_DETAIL_QUERY` en
> `services/queries/animeDetail.graphql.ts` con campos extendidos (descripción,
> studio, estado, temporada, formato, episodios totales, trailer, relaciones).
> Define el tipo `AnimeDetail` que extiende `Anime`. Agrega `getAnimeDetail`
> al servicio y crea `useAnimeDetail` con `staleTime` de 30 minutos.

### Fase 2 — Persistencia local

> **Prompt 2.1:** Crea la base de datos Dexie en `db/db.ts` con las tablas
> `favorites`, `watchedEpisodes` y `config` según el esquema del
> ARCHITECTURE.md.

> **Prompt 2.2:** Crea el hook `useFavoritesDb` en `db/useFavoritesDb.ts`
> con operaciones: `addFavorite`, `removeFavorite`, `isFavorite`, `getAllFavorites`.
> Usa `useLiveQuery` de Dexie para reactividad automática.

> **Prompt 2.3:** Crea el hook `useFavorite` en `hooks/useFavorite.ts` que
> combine `useFavoritesDb` para un anime específico (recibe `animeId`).
> Devuelve `{ isFavorite, toggleFavorite }`.

### Fase 3 — Componentes base

> **Prompt 3.1:** Crea los componentes UI primitivos en `components/ui/`:
> `Button.tsx` (variantes: primary, secondary, icon), `Skeleton.tsx`
> (placeholder de carga con animación pulse) y `ErrorBanner.tsx` (muestra
> error con botón de reintentar). Usa Tailwind para todos los estilos.

> **Prompt 3.2:** Crea `components/anime-card/AnimeCard.tsx`. Recibe un
> `Anime` como prop. Muestra imagen de portada, título (romaji, con
> fallback a english), género principal, score, y badge de airing si tiene
> `nextAiringEpisode`. Incluye botón de favorito (corazón).

> **Prompt 3.3:** Crea `components/airing-badge/AiringBadge.tsx`. Recibe
> `timeUntilAiring` (en segundos). Renderiza el badge correcto según las
> reglas de la sección 5.3 del ARCHITECTURE.md ("Nuevo episodio",
> "Sale en X min", "Sale hoy", "Sale mañana").

> **Prompt 3.4:** Crea `components/countdown-timer/CountdownTimer.tsx`.
> Recibe `airingAt` (Unix timestamp). Usa el hook `useCountdown` para
> mostrar cuenta regresiva en formato "Xd Xh Xm Xs". Cuando llega a cero
> muestra "Al aire".

> **Prompt 3.5:** Crea el hook `useCountdown.ts` en `hooks/`. Recibe
> `airingAt` (Unix timestamp en segundos). Devuelve
> `{ days, hours, minutes, seconds, isAired }`. Usa `setInterval` de 1s.
> Limpia el intervalo al desmontar.

### Fase 4 — Páginas y navegación

> **Prompt 4.1:** Configura `react-router-dom` en `app/routes.tsx` con las
> rutas: `/` (home), `/schedule` (calendario), `/search` (búsqueda),
> `/anime/:id` (detalle), `/favorites` (favoritos). Crea el layout principal
> en `App.tsx` con navegación inferior tipo tab bar para móvil (Home,
> Calendario, Buscar, Favoritos) y sidebar para desktop.

> **Prompt 4.2:** Implementa `features/home/HomePage.tsx`. Muestra una
> sección "Emitiendo hoy" (animes que salen hoy con countdown) y otra
> "Trending" (grid de `AnimeCard`). Usa `useSchedule` para hoy y
> `useTrending`.

> **Prompt 4.3:** Implementa `features/schedule/SchedulePage.tsx`.
> Crea `components/schedule-grid/ScheduleGrid.tsx`. Muestra los 7 días de
> la semana con los animes que emiten cada día. Usa `groupByDay` de `lib/`
> para agrupar por día en hora local. Desktop: columnas. Móvil: secciones
> verticales con el día como header.

> **Prompt 4.4:** Implementa `features/search/SearchPage.tsx`. Input de
> búsqueda con debounce (300ms). Muestra resultados como grid de `AnimeCard`.
> Estado vacío con sugerencia de qué buscar.

> **Prompt 4.5:** Implementa `features/anime-detail/AnimeDetailPage.tsx`.
> Muestra portada grande, título, sinopsis, info (estudio, formato, episodios,
> temporada, score), countdown del próximo episodio, botón de favorito y
> lista de relaciones (secuelas, precuelas).

> **Prompt 4.6:** Implementa `features/favorites/FavoritesPage.tsx`.
> Muestra los animes favoritos del usuario (de Dexie) como grid de
> `AnimeCard`. Cada card muestra su countdown actual (re-fetch de AniList).
> Estado vacío con mensaje invitando a agregar favoritos.

### Fase 5 — Utilidades y pulido

> **Prompt 5.1:** Crea `lib/formatTime.ts` con funciones para formatear
> timestamps a hora local (usa `Intl.DateTimeFormat`), formatear duración
> ("en 2h 30m"), y obtener el nombre del día de la semana en español.
> Crea `lib/groupByDay.ts` que agrupe un array de episodios por día de la
> semana local.

> **Prompt 5.2:** Crea `lib/constants.ts` con constantes compartidas:
> `ANILIST_URL`, stale times por recurso, breakpoints de badge (3600, 86400),
> y configuración por defecto del usuario.

> **Prompt 5.3:** Revisa toda la app: agrega estados de carga (Skeleton) en
> cada página, manejo de errores (ErrorBanner con retry), y estado vacío
> donde corresponda. Asegúrate de que la app funcione correctamente sin
> conexión mostrando datos de Dexie y banners informativos.

### Fase 6 — PWA y deploy

> **Prompt 6.1:** Revisa y ajusta la configuración PWA: verifica que el
> manifest sea completo (nombre, iconos, colores, display: standalone),
> que el service worker precachee correctamente, y que las imágenes de
> AniList se cacheen con stale-while-revalidate. Agrega un prompt de
> instalación personalizado.

> **Prompt 6.2:** Agrega meta tags en `index.html` para SEO básico y
> redes sociales (Open Graph). Configura el build de producción y verifica
> que `vite build` produzca un bundle optimizado y funcional.

---

## 8. Convenciones de nombres

Estas convenciones se aplican en toda la base de código y en todos los prompts.

### 8.1 Componentes — PascalCase

Archivos `.tsx`. El nombre del archivo coincide con el export default/named.

| Ejemplo | Archivo |
|---------|---------|
| `AnimeCard` | `components/anime-card/AnimeCard.tsx` |
| `CountdownTimer` | `components/countdown-timer/CountdownTimer.tsx` |
| `HomePage` | `features/home/HomePage.tsx` |
| `ErrorBanner` | `components/ui/ErrorBanner.tsx` |

### 8.2 Hooks — camelCase con prefijo `use`

Archivos `.ts`. Siempre empiezan con `use`.

| Ejemplo | Archivo |
|---------|---------|
| `useCountdown` | `hooks/useCountdown.ts` |
| `useFavorite` | `hooks/useFavorite.ts` |
| `useTrending` | `query/useTrending.ts` |
| `useFavoritesDb` | `db/useFavoritesDb.ts` |

### 8.3 Servicios — camelCase

Archivos `.ts`. Describen su función o dominio.

| Ejemplo | Archivo |
|---------|---------|
| `anilistClient` | `services/anilistClient.ts` |
| `anilistService` | `services/anilistService.ts` |

### 8.4 Tipos e interfaces — PascalCase

Definidos en archivos `.ts` dentro de `types/`. Sin prefijo `I` para interfaces.

| Ejemplo | Tipo |
|---------|------|
| `Anime` | `interface` |
| `AiringEpisode` | `interface` |
| `AnimeTitle` | `interface` |
| `MediaFormat` | `type` (union de strings) |
| `AnilistPageResponse<T>` | `interface` (genérica) |

### 8.5 Carpetas — kebab-case

Todas las carpetas usan kebab-case, sin excepciones.

| Ejemplo |
|---------|
| `anime-card/` |
| `airing-badge/` |
| `countdown-timer/` |
| `schedule-grid/` |
| `anime-detail/` |

### 8.6 Queries GraphQL — camelCase + sufijo `.graphql.ts`

| Ejemplo | Archivo |
|---------|---------|
| `TRENDING_QUERY` | `services/queries/trending.graphql.ts` |
| `SCHEDULE_QUERY` | `services/queries/schedule.graphql.ts` |

La constante exportada usa UPPER_SNAKE_CASE (es una constante inmutable).

### 8.7 Utilidades — camelCase

Archivos `.ts` en `lib/`. Funciones puras, sin estado React.

| Ejemplo | Archivo |
|---------|---------|
| `formatTime` | `lib/formatTime.ts` |
| `groupByDay` | `lib/groupByDay.ts` |
| `constants` | `lib/constants.ts` |
