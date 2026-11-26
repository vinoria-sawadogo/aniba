import type { AniListMedia } from "./anilist";
import { cleanDescription } from "./clean-text";
import { anime } from "../db/schema";

type NewAnime = typeof anime.$inferInsert;

export function toAnimeRow(media: AniListMedia): NewAnime | null {
  const titleRomaji = media.title.romaji ?? media.title.english;

  if (titleRomaji === null) {
    return null;
  }

  return {
    anilistId: media.id,
    titleRomaji,
    titleEnglish: media.title.english,
    coverUrl: media.coverImage.large,
    synopsis: cleanDescription(media.description),
    format: media.format,
    releaseStatus: media.status,
    season: media.season,
    seasonYear: media.seasonYear,
    episodes: media.episodes,
  };
}
