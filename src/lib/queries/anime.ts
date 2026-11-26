import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { anime } from "@/db/schema";

const MAIN_FORMATS = ["TV", "TV_SHORT", "MOVIE", "ONA", "OVA"];

export async function getSeasonAnime(season: string, year: number) {
  return db
    .select({
      id: anime.id,
      titleRomaji: anime.titleRomaji,
      titleEnglish: anime.titleEnglish,
      coverUrl: anime.coverUrl,
      format: anime.format,
      episodes: anime.episodes,
    })
    .from(anime)
    .where(
      and(
        eq(anime.season, season.toUpperCase()),
        eq(anime.seasonYear, year),
        inArray(anime.format, MAIN_FORMATS),
      ),
    )
    .orderBy(asc(anime.titleRomaji));
}
