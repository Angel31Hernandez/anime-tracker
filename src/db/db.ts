import Dexie, { type Table } from "dexie";

export interface FavoriteEntry {
  animeId: number;
  addedAt: number;
  title: string;
  coverUrl: string;
}

export interface WatchedEpisode {
  animeId: number;
  episode: number;
  watchedAt: number;
}

export interface UserConfig {
  key: string;
  value: string;
}

class AnimeTrackerDb extends Dexie {
  favorites!: Table<FavoriteEntry, number>;
  watchedEpisodes!: Table<WatchedEpisode, [number, number]>;
  config!: Table<UserConfig, string>;

  constructor() {
    super("anime-tracker");
    this.version(1).stores({
      favorites: "animeId, addedAt",
      watchedEpisodes: "[animeId+episode], animeId",
      config: "key",
    });
  }
}

export const db = new AnimeTrackerDb();
