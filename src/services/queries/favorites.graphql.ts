export const FAVORITES_QUERY = `
  query Favorites($ids: [Int], $perPage: Int) {
    Page(perPage: $perPage) {
      media(id_in: $ids, type: ANIME) {
        id
        title { romaji english native }
        coverImage { large color }
        episodes
        nextAiringEpisode { airingAt timeUntilAiring episode }
        genres
        averageScore
        format
      }
    }
  }
`;
