import { useQuery } from "@tanstack/react-query";
import { searchAnime } from "../services/anilistService";
import { STALE_TIME } from "../lib/constants";

export function useSearch(search: string, page = 1) {
  return useQuery({
    queryKey: ["search", search, page],
    queryFn: () => searchAnime(search, page),
    staleTime: STALE_TIME.search,
    enabled: search.trim().length > 0,
  });
}
