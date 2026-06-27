# Anime Tracker

PWA para rastrear estrenos de anime: horarios en hora local, countdown en vivo, calendario semanal, favoritos y búsqueda. No reproduce video ni requiere backend propio.

Los datos se obtienen directamente de la API pública de [AniList](https://anilist.co) (GraphQL) desde el cliente.

## Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- TanStack Query (caché de requests)
- Dexie (IndexedDB — favoritos y configuración local)
- vite-plugin-pwa (Workbox — instalable y offline)
- react-router-dom

## Desarrollo

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`.

## Build

```bash
npm run build
npm run preview
```

## Características

- **Inicio:** trending + episodios emitiendo hoy con countdown en vivo
- **Calendario:** semana completa (lunes a domingo), navegación entre semanas
- **Búsqueda:** por nombre con debounce
- **Detalle:** sinopsis, info del estudio, próximo episodio, relaciones
- **Favoritos:** persistidos en IndexedDB, datos frescos de AniList
- **PWA:** instalable, funciona offline con assets precacheados e imágenes cacheadas
