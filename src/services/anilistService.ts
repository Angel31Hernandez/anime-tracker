import { anilistFetch } from "./anilistClient";
import { TRENDING_QUERY } from "./queries/trending.graphql";
import { SCHEDULE_QUERY } from "./queries/schedule.graphql";
import { SEARCH_QUERY } from "./queries/search.graphql";
import { ANIME_DETAIL_QUERY } from "./queries/animeDetail.graphql";
import { FAVORITES_QUERY } from "./queries/favorites.graphql";
import type {
  AnilistPageResponse,
  AnilistScheduleResponse,
} from "../types/anilistResponses";
import type { Anime, AnilistDetailResponse, ScheduleEntry } from "../types/anime";

export async function getTrending(page = 1, perPage = 20) {
  return anilistFetch<AnilistPageResponse<Anime>>(TRENDING_QUERY, {
    page,
    perPage,
  });
}

export async function getScheduleAllPages(
  airingAtGreater: number,
  airingAtLesser: number,
): Promise<ScheduleEntry[]> {
  const perPage = 50;
  let page = 1;
  const all: ScheduleEntry[] = [];

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const res = await anilistFetch<AnilistScheduleResponse>(SCHEDULE_QUERY, {
      airingAtGreater,
      airingAtLesser,
      page,
      perPage,
    });
    all.push(...res.Page.airingSchedules);
    if (!res.Page.pageInfo.hasNextPage) break;
    page++;
  }

  return all;
}

export async function searchAnime(search: string, page = 1, perPage = 20) {
  return anilistFetch<AnilistPageResponse<Anime>>(SEARCH_QUERY, {
    search,
    page,
    perPage,
  });
}

export async function getAnimeDetail(id: number) {
  return anilistFetch<AnilistDetailResponse>(ANIME_DETAIL_QUERY, { id });
}

export async function getAnimesByIds(ids: number[]) {
  return anilistFetch<AnilistPageResponse<Anime>>(FAVORITES_QUERY, {
    ids,
    perPage: ids.length,
  });
}
