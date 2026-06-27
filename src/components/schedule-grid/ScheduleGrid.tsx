import type { DayGroup } from "../../lib/groupByDay";
import { formatLocalTime } from "../../lib/formatTime";
import { AiringBadge } from "../airing-badge/AiringBadge";

interface ScheduleGridProps {
  days: DayGroup[];
  today: string;
}

export function ScheduleGrid({ days, today }: ScheduleGridProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      {days.map((day) => {
        const isToday = day.label === today;
        return (
          <div key={day.date.toISOString()} className="flex flex-col gap-2">
            <h3
              className={`sticky top-0 z-10 rounded-lg px-3 py-1.5 text-sm font-semibold ${
                isToday
                  ? "bg-violet-500/20 text-violet-300"
                  : "bg-zinc-900 text-zinc-300"
              }`}
            >
              {day.label}
              {isToday && " — Hoy"}
            </h3>

            {day.entries.length === 0 ? (
              <p className="px-2 py-4 text-center text-xs text-zinc-600">
                Sin estrenos
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {day.entries.map((entry) => {
                  const liveTimeUntil =
                    entry.airingAt - Math.floor(Date.now() / 1000);
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center gap-2.5 rounded-lg bg-zinc-900 p-2"
                    >
                      <img
                        src={entry.media.coverImage.large}
                        alt={entry.media.title.romaji}
                        className="h-14 w-10 shrink-0 rounded object-cover"
                        loading="lazy"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-white">
                          {entry.media.title.romaji || entry.media.title.english}
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          Ep {entry.episode} · {formatLocalTime(entry.airingAt)}
                        </p>
                        <AiringBadge timeUntilAiring={liveTimeUntil} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
