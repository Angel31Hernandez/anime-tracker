import { Link } from "react-router-dom";
import type { Anime } from "../../types/anime";
import { useFavorite } from "../../hooks/useFavorite";
import { AiringBadge } from "../airing-badge/AiringBadge";

interface AnimeCardProps {
  anime: Anime;
}

export function AnimeCard({ anime }: AnimeCardProps) {
  const displayTitle = anime.title.romaji || anime.title.english || "Sin título";
  const { isFavorite, toggleFavorite } = useFavorite(
    anime.id,
    displayTitle,
    anime.coverImage.large,
  );

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl bg-zinc-900">
      <Link to={`/anime/${anime.id}`} className="relative aspect-[3/4] overflow-hidden">
        <img
          src={anime.coverImage.large}
          alt={displayTitle}
          className="h-full w-full object-cover transition-transform group-hover:scale-105"
          loading="lazy"
        />

        {anime.nextAiringEpisode && (
          <div className="absolute bottom-2 left-2">
            <AiringBadge timeUntilAiring={anime.nextAiringEpisode.timeUntilAiring} />
          </div>
        )}
      </Link>

      <button
        onClick={(e) => { e.preventDefault(); toggleFavorite(); }}
        className="absolute top-2 right-2 z-10 rounded-full bg-zinc-950/70 p-1.5 transition-colors hover:bg-zinc-950/90"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill={isFavorite ? "#a78bfa" : "none"}
          stroke={isFavorite ? "#a78bfa" : "#d4d4d8"}
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
          />
        </svg>
      </button>

      <Link to={`/anime/${anime.id}`} className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-medium leading-tight text-white">
          {displayTitle}
        </h3>

        <div className="mt-auto flex items-center justify-between text-xs text-zinc-400">
          {anime.genres[0] && <span>{anime.genres[0]}</span>}
          {anime.averageScore != null && (
            <span className="text-cyan-400">{anime.averageScore}%</span>
          )}
        </div>
      </Link>
    </div>
  );
}
