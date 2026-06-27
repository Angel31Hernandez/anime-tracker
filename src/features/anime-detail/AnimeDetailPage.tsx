import { useParams, Link } from "react-router-dom";
import { useAnimeDetail } from "../../query/useAnimeDetail";
import { useFavorite } from "../../hooks/useFavorite";
import { CountdownTimer } from "../../components/countdown-timer/CountdownTimer";
import { formatLocalTime } from "../../lib/formatTime";
import { Skeleton } from "../../components/ui/Skeleton";
import { ErrorBanner } from "../../components/ui/ErrorBanner";

const STATUS_LABELS: Record<string, string> = {
  FINISHED: "Finalizado",
  RELEASING: "En emisión",
  NOT_YET_RELEASED: "No estrenado",
  CANCELLED: "Cancelado",
  HIATUS: "En pausa",
};

const SEASON_LABELS: Record<string, string> = {
  WINTER: "Invierno",
  SPRING: "Primavera",
  SUMMER: "Verano",
  FALL: "Otoño",
};

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .trim();
}

function InfoItem({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-2 border-b border-zinc-800 py-2 text-sm">
      <span className="text-zinc-400">{label}</span>
      <span className="text-right text-white">{value}</span>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 sm:flex-row">
        <Skeleton className="aspect-[3/4] w-48 shrink-0" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="mt-4 h-24 w-full" />
        </div>
      </div>
    </div>
  );
}

export function AnimeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error, refetch } = useAnimeDetail(Number(id));
  const anime = data?.Media;

  const displayTitle = anime
    ? anime.title.romaji || anime.title.english || "Sin título"
    : "";

  const { isFavorite, toggleFavorite } = useFavorite(
    Number(id),
    displayTitle,
    anime?.coverImage.large ?? "",
  );

  if (isLoading) return <DetailSkeleton />;
  if (error) return <ErrorBanner error={error} onRetry={() => refetch()} />;
  if (!anime) return null;

  const studio = anime.studios.nodes[0]?.name ?? null;
  const season = anime.season
    ? `${SEASON_LABELS[anime.season] ?? anime.season} ${anime.seasonYear ?? ""}`
    : null;
  const description = anime.description ? stripHtml(anime.description) : null;

  return (
    <div className="space-y-6">
      {/* Header: portada + info */}
      <div className="flex flex-col gap-6 sm:flex-row">
        <img
          src={anime.coverImage.large}
          alt={displayTitle}
          className="w-48 shrink-0 self-start rounded-xl object-cover"
        />

        <div className="flex-1 space-y-4">
          {/* Títulos */}
          <div>
            <h1 className="text-2xl font-bold">{displayTitle}</h1>
            {anime.title.english && anime.title.english !== anime.title.romaji && (
              <p className="text-sm text-zinc-400">{anime.title.english}</p>
            )}
            {anime.title.native && (
              <p className="text-sm text-zinc-500">{anime.title.native}</p>
            )}
          </div>

          {/* Favorito */}
          <button
            onClick={toggleFavorite}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              isFavorite
                ? "bg-violet-500/20 text-violet-300"
                : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill={isFavorite ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
              />
            </svg>
            {isFavorite ? "En favoritos" : "Agregar a favoritos"}
          </button>

          {/* Próximo episodio */}
          {anime.nextAiringEpisode && (
            <div className="rounded-lg bg-zinc-900 p-3">
              <p className="mb-1 text-xs text-zinc-400">Próximo episodio</p>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Ep {anime.nextAiringEpisode.episode} ·{" "}
                  {formatLocalTime(anime.nextAiringEpisode.airingAt)}
                </span>
                <CountdownTimer airingAt={anime.nextAiringEpisode.airingAt} />
              </div>
            </div>
          )}

          {/* Info */}
          <div>
            <InfoItem label="Estudio" value={studio} />
            <InfoItem label="Formato" value={anime.format} />
            <InfoItem
              label="Episodios"
              value={anime.episodes != null ? String(anime.episodes) : null}
            />
            <InfoItem label="Temporada" value={season} />
            <InfoItem label="Estado" value={STATUS_LABELS[anime.status] ?? anime.status} />
            <InfoItem
              label="Score"
              value={anime.averageScore != null ? `${anime.averageScore}%` : null}
            />
          </div>
        </div>
      </div>

      {/* Sinopsis */}
      {description && (
        <section>
          <h2 className="mb-2 text-lg font-bold">Sinopsis</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
            {description}
          </p>
        </section>
      )}

      {/* Relaciones */}
      {anime.relations.edges.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold">Relaciones</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {anime.relations.edges.map((edge) => (
              <Link
                key={`${edge.relationType}-${edge.node.id}`}
                to={`/anime/${edge.node.id}`}
                className="flex gap-2.5 rounded-lg bg-zinc-900 p-2 transition-colors hover:bg-zinc-800"
              >
                <img
                  src={edge.node.coverImage.large}
                  alt={edge.node.title.romaji}
                  className="h-16 w-11 shrink-0 rounded object-cover"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-white">
                    {edge.node.title.romaji || edge.node.title.english}
                  </p>
                  <p className="text-[11px] text-violet-400">{edge.relationType}</p>
                  <p className="text-[11px] text-zinc-500">{edge.node.format}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
