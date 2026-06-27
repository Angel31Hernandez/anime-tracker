import { useQuery } from "@tanstack/react-query";
import { getAnimeDetail } from "../services/anilistService";
import { STALE_TIME } from "../lib/constants";

export function useAnimeDetail(id: number) {
  return useQuery({
    queryKey: ["animeDetail", id],
    queryFn: () => getAnimeDetail(id),
    staleTime: STALE_TIME.detail,
  });
}
