const ANILIST_URL = "https://graphql.anilist.co";

export type Season = "WINTER" | "SPRING" | "SUMMER" | "FALL";

export type AniListMedia = {
  id: number;
  title: { romaji: string | null; english: string | null };
  coverImage: { large: string | null };
  description: string | null;
  format: string | null;
  status: string | null;
  season: Season | null;
  seasonYear: number | null;
  episodes: number | null;
  genres: string[];
  tags: { name: string; rank: number; isMediaSpoiler: boolean }[];
};

type SeasonPage = {
  hasNextPage: boolean;
  media: AniListMedia[];
};

const SEASON_QUERY = `
  query ($page: Int, $season: MediaSeason, $seasonYear: Int) {
    Page(page: $page, perPage: 50) {
      pageInfo {
        hasNextPage
      }
      media(
        type: ANIME
        season: $season
        seasonYear: $seasonYear
        isAdult: false
        sort: ID
      ) {
        id
        title {
          romaji
          english
        }
        coverImage {
          large
        }
        description(asHtml: false)
        format
        status
        season
        seasonYear
        episodes
        genres
        tags {
          name
          rank
          isMediaSpoiler
        }
      }
    }
  }
`;

export async function fetchSeasonPage(
  season: Season,
  seasonYear: number,
  page: number,
): Promise<SeasonPage> {
  const response = await fetch(ANILIST_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query: SEASON_QUERY,
      variables: { page, season, seasonYear },
    }),
  });

  if (!response.ok) {
    throw new Error(`AniList returned HTTP ${response.status}`);
  }

  const json = await response.json();

  if (json.errors) {
    throw new Error(`AniList error: ${JSON.stringify(json.errors)}`);
  }

  const pageData = json.data.Page;
  return {
    hasNextPage: pageData.pageInfo.hasNextPage,
    media: pageData.media,
  };
}
