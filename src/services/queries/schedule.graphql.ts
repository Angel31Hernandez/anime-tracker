export const SCHEDULE_QUERY = `
  query Schedule($page: Int, $perPage: Int, $airingAtGreater: Int, $airingAtLesser: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        hasNextPage
        currentPage
      }
      airingSchedules(
        airingAt_greater: $airingAtGreater
        airingAt_lesser: $airingAtLesser
        sort: TIME
      ) {
        id
        airingAt
        timeUntilAiring
        episode
        media {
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
  }
`;
