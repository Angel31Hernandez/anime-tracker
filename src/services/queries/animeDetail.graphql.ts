export const ANIME_DETAIL_QUERY = `
  query AnimeDetail($id: Int) {
    Media(id: $id, type: ANIME) {
      id
      title { romaji english native }
      coverImage { large color }
      episodes
      nextAiringEpisode { airingAt timeUntilAiring episode }
      genres
      averageScore
      format
      description(asHtml: false)
      status
      season
      seasonYear
      trailer { id site }
      studios(isMain: true) { nodes { name } }
      relations {
        edges {
          relationType
          node {
            id
            title { romaji english native }
            coverImage { large color }
            format
            status
          }
        }
      }
    }
  }
`;
