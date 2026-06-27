import { useQuery } from "@tanstack/react-query";
import { useFavoritesDb } from "../../db/useFavoritesDb";
import { getAnimesByIds } from "../../services/anilistService";
import { STALE_TIME } from "../../lib/constants";
import { AnimeCard } from "../../components/anime-card/AnimeCard";
import { Skeleton } from "../../components/ui/Skeleton";
import { ErrorBanner } from "../../components/ui/ErrorBanner";

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex flex-col gap-1.5">
          <Skeleton className="aspect-[3/4] w-full" />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-2.5 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function FavoritesPage() {
  const { favorites } = useFavoritesDb();
  const ids = favorites.map((f) => f.animeId);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["favorites", ids],
    queryFn: () => getAnimesByIds(ids),
    staleTime: STALE_TIME.favorites,
    enabled: ids.length > 0,
  });

  const animes = data?.Page.media ?? [];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Favoritos</h2>

      {error && <ErrorBanner error={error} onRetry={() => refetch()} />}

      {ids.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-lg text-zinc-400">Aún no tienes favoritos</p>
          <p className="mt-1 text-sm text-zinc-600">
            Explora el inicio o busca un anime y toca el corazón para guardarlo aquí.
          </p>
        </div>
      )}

      {ids.length > 0 && isLoading && <SkeletonGrid />}

      {animes.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {animes.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      )}
    </div>
  );
}
