export interface Anime {
  id: number;
  title: AnimeTitle;
  coverImage: CoverImage;
  episodes: number | null;
  nextAiringEpisode: AiringEpisode | null;
  genres: string[];
  averageScore: number | null;
  format: MediaFormat;
}

export interface AnimeTitle {
  romaji: string;
  english: string | null;
  native: string | null;
}

export interface CoverImage {
  large: string;
  color: string | null;
}

export interface AiringEpisode {
  airingAt: number;
  timeUntilAiring: number;
  episode: number;
}

export type MediaFormat =
  | "TV"
  | "TV_SHORT"
  | "MOVIE"
  | "SPECIAL"
  | "OVA"
  | "ONA"
  | "MUSIC";

export type MediaStatus =
  | "FINISHED"
  | "RELEASING"
  | "NOT_YET_RELEASED"
  | "CANCELLED"
  | "HIATUS";

export type MediaSeason = "WINTER" | "SPRING" | "SUMMER" | "FALL";

export interface Trailer {
  id: string;
  site: string;
}

export interface Studio {
  name: string;
}

export interface RelationEdge {
  relationType: string;
  node: {
    id: number;
    title: AnimeTitle;
    coverImage: CoverImage;
    format: MediaFormat;
    status: MediaStatus;
  };
}

export interface AnimeDetail extends Anime {
  description: string | null;
  status: MediaStatus;
  season: MediaSeason | null;
  seasonYear: number | null;
  trailer: Trailer | null;
  studios: { nodes: Studio[] };
  relations: { edges: RelationEdge[] };
}

export interface AnilistDetailResponse {
  Media: AnimeDetail;
}

export interface ScheduleEntry {
  id: number;
  airingAt: number;
  timeUntilAiring: number;
  episode: number;
  media: Anime;
}
