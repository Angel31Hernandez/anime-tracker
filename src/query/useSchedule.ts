import { useQuery } from "@tanstack/react-query";
import { getScheduleAllPages } from "../services/anilistService";
import { STALE_TIME } from "../lib/constants";

export function useSchedule(airingAtGreater: number, airingAtLesser: number) {
  return useQuery({
    queryKey: ["schedule", airingAtGreater, airingAtLesser],
    queryFn: () => getScheduleAllPages(airingAtGreater, airingAtLesser),
    staleTime: STALE_TIME.schedule,
  });
}
