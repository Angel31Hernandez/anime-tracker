import { useState, useEffect } from "react";
import { useSearch } from "../../query/useSearch";
import { AnimeCard } from "../../components/anime-card/AnimeCard";
import { Skeleton } from "../../components/ui/Skeleton";
import { ErrorBanner } from "../../components/ui/ErrorBanner";

function useDebounce(value: string, ms: number) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);

  return debounced;
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className="flex flex-col gap-1.5">
          <Skeleton className="aspect-[3/4] w-full" />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-2.5 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function SearchPage() {
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 300);
  const { data, isLoading, error, refetch } = useSearch(debounced);

  const hasQuery = debounced.trim().length > 0;
  const results = data?.Page.media ?? [];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Buscar</h2>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Nombre del anime..."
        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-violet-500"
      />

      {error && <ErrorBanner error={error} onRetry={() => refetch()} />}

      {!hasQuery && (
        <p className="py-12 text-center text-sm text-zinc-500">
          Busca por nombre — prueba "Frieren", "One Piece" o "Dandadan"
        </p>
      )}

      {hasQuery && isLoading && <SkeletonGrid />}

      {hasQuery && !isLoading && !error && results.length === 0 && (
        <p className="py-12 text-center text-sm text-zinc-500">
          Sin resultados para "{debounced}"
        </p>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {results.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      )}
    </div>
  );
}
