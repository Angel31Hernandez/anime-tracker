import { useQuery } from "@tanstack/react-query";
import { getTrending } from "../services/anilistService";
import { STALE_TIME } from "../lib/constants";

export function useTrending(page = 1) {
  return useQuery({
    queryKey: ["trending", page],
    queryFn: () => getTrending(page),
    staleTime: STALE_TIME.trending,
  });
}
