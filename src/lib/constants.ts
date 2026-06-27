export const ANILIST_URL = "https://graphql.anilist.co";

export const STALE_TIME = {
  trending: 5 * 60 * 1000,
  schedule: 10 * 60 * 1000,
  detail: 30 * 60 * 1000,
  favorites: 5 * 60 * 1000,
  search: 0,
} as const;

export const BADGE_THRESHOLD = {
  aired: 0,
  urgent: 3600,
  today: 86400,
  tomorrow: 172800,
} as const;
