export const SEARCH_QUERY = `
  query Search($search: String, $page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        hasNextPage
        currentPage
      }
      media(type: ANIME, search: $search, sort: SEARCH_MATCH) {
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
