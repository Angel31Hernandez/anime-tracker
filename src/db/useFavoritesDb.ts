import { useLiveQuery } from "dexie-react-hooks";
import { db, type FavoriteEntry } from "./db";

export function useFavoritesDb() {
  const favorites = useLiveQuery(() => db.favorites.toArray()) ?? [];

  async function addFavorite(entry: Omit<FavoriteEntry, "addedAt">) {
    await db.favorites.put({ ...entry, addedAt: Date.now() });
  }

  async function removeFavorite(animeId: number) {
    await db.favorites.delete(animeId);
  }

  function isFavorite(animeId: number) {
    return favorites.some((f) => f.animeId === animeId);
  }

  return { favorites, addFavorite, removeFavorite, isFavorite };
}
