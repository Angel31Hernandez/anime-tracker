export const TRENDING_QUERY = `
  query Trending($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        hasNextPage
        currentPage
      }
      media(type: ANIME, sort: TRENDING_DESC, status: RELEASING) {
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
