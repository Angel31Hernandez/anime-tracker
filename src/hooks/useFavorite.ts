import { useFavoritesDb } from "../db/useFavoritesDb";

export function useFavorite(
  animeId: number,
  title: string,
  coverUrl: string,
) {
  const { isFavorite, addFavorite, removeFavorite } = useFavoritesDb();

  const favorite = isFavorite(animeId);

  async function toggleFavorite() {
    if (favorite) {
      await removeFavorite(animeId);
    } else {
      await addFavorite({ animeId, title, coverUrl });
    }
  }

  return { isFavorite: favorite, toggleFavorite };
}
