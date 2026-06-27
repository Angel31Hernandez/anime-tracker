import { useTrending } from "../../query/useTrending";
import { useSchedule } from "../../query/useSchedule";
import { AnimeCard } from "../../components/anime-card/AnimeCard";
import { CountdownTimer } from "../../components/countdown-timer/CountdownTimer";
import { Skeleton } from "../../components/ui/Skeleton";
import { ErrorBanner } from "../../components/ui/ErrorBanner";

function todayRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return {
    from: Math.floor(start.getTime() / 1000),
    to: Math.floor(end.getTime() / 1000),
  };
}

function SkeletonCards({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-1.5">
          <Skeleton className="aspect-[3/4] w-full" />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-2.5 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function HomePage() {
  const { from, to } = todayRange();
  const schedule = useSchedule(from, to);
  const trending = useTrending();

  return (
    <div className="space-y-8">
      {/* Emitiendo hoy */}
      <section>
        <h2 className="mb-4 text-lg font-bold">Emitiendo hoy</h2>

        {schedule.error && (
          <ErrorBanner error={schedule.error} onRetry={() => schedule.refetch()} />
        )}

        {schedule.isLoading && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        )}

        {schedule.data && (
          schedule.data.length === 0 ? (
            <p className="text-sm text-zinc-500">No hay episodios programados para hoy.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {schedule.data.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 rounded-xl bg-zinc-900 p-3"
                >
                  <img
                    src={entry.media.coverImage.large}
                    alt={entry.media.title.romaji}
                    className="h-16 w-12 shrink-0 rounded-lg object-cover"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {entry.media.title.romaji || entry.media.title.english}
                    </p>
                    <p className="text-xs text-zinc-400">
                      Ep {entry.episode}
                    </p>
                  </div>
                  <CountdownTimer airingAt={entry.airingAt} />
                </div>
              ))}
            </div>
          )
        )}
      </section>

      {/* Trending */}
      <section>
        <h2 className="mb-4 text-lg font-bold">Trending</h2>

        {trending.error && (
          <ErrorBanner error={trending.error} onRetry={() => trending.refetch()} />
        )}

        {trending.isLoading && <SkeletonCards count={12} />}

        {trending.data && (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
            {trending.data.Page.media.map((anime) => (
              <AnimeCard key={anime.id} anime={anime} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
