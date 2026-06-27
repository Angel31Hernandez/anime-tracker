import { useState, useMemo } from "react";
import { useSchedule } from "../../query/useSchedule";
import { groupByDay } from "../../lib/groupByDay";
import { getDayName } from "../../lib/formatTime";
import { ScheduleGrid } from "../../components/schedule-grid/ScheduleGrid";
import { Skeleton } from "../../components/ui/Skeleton";
import { ErrorBanner } from "../../components/ui/ErrorBanner";
import { Button } from "../../components/ui/Button";

function weekRange(offset: number) {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  monday.setDate(monday.getDate() - ((dayOfWeek + 6) % 7) + offset * 7);

  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 7);

  return {
    from: Math.floor(monday.getTime() / 1000),
    to: Math.floor(sunday.getTime() / 1000),
    label:
      offset === 0
        ? "Esta semana"
        : offset === 1
          ? "Próxima semana"
          : "Semana anterior",
  };
}

function SkeletonSchedule() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ))}
    </div>
  );
}

export function SchedulePage() {
  const [weekOffset, setWeekOffset] = useState(0);
  const { from, to, label } = weekRange(weekOffset);
  const { data, isLoading, error, refetch } = useSchedule(from, to);

  const today = getDayName(new Date());

  const days = useMemo(() => {
    if (!data) return [];
    return groupByDay(data, from);
  }, [data, from]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Calendario</h2>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => setWeekOffset((w) => w - 1)}>
            &larr;
          </Button>
          <span className="min-w-[120px] text-center text-sm text-zinc-300">
            {label}
          </span>
          <Button variant="secondary" onClick={() => setWeekOffset((w) => w + 1)}>
            &rarr;
          </Button>
        </div>
      </div>

      {error && <ErrorBanner error={error} onRetry={() => refetch()} />}
      {isLoading && <SkeletonSchedule />}
      {data && <ScheduleGrid days={days} today={today} />}
    </div>
  );
}
