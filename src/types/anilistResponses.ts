import type { ScheduleEntry } from "./anime";

export interface PageInfo {
  hasNextPage: boolean;
  currentPage: number;
}

export interface AnilistPageResponse<T> {
  Page: {
    pageInfo: PageInfo;
    media: T[];
  };
}

export interface AnilistScheduleResponse {
  Page: {
    pageInfo: PageInfo;
    airingSchedules: ScheduleEntry[];
  };
}
