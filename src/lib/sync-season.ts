import { inArray, sql } from "drizzle-orm";
import { db } from "../db";
import { anime, animeTags, tags } from "../db/schema";
import { fetchSeasonPage, type AniListMedia, type Season } from "./anilist";
import { toAnimeRow } from "./map-anime";
type NewAnime = typeof anime.$inferInsert;

const PAUSE_BETWEEN_PAGES_MS = 2000;
const MAX_ATTEMPTS = 4;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPageWithRetry(season: Season, year: number, page: number) {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      return await fetchSeasonPage(season, year, page);
    } catch (error) {
      lastError = error;
      await sleep(attempt * 3000);
    }
  }

  throw lastError;
}

async function savePage(media: AniListMedia[]) {
  const valid: { item: AniListMedia; row: NewAnime }[] = [];

  for (const item of media) {
    const row = toAnimeRow(item);
    if (row !== null) {
      valid.push({ item, row });
    }
  }

  if (valid.length === 0) {
    return 0;
  }

  return db.transaction(async (tx) => {
    const saved = await tx
      .insert(anime)
      .values(valid.map((entry) => entry.row))
      .onConflictDoUpdate({
        target: anime.anilistId,
        set: {
          titleRomaji: sql`excluded.title_romaji`,
          titleEnglish: sql`excluded.title_english`,
          coverUrl: sql`excluded.cover_url`,
          synopsis: sql`excluded.synopsis`,
          format: sql`excluded.format`,
          releaseStatus: sql`excluded.release_status`,
          season: sql`excluded.season`,
          seasonYear: sql`excluded.season_year`,
          episodes: sql`excluded.episodes`,
          syncedAt: sql`now()`,
        },
      })
      .returning({ id: anime.id, anilistId: anime.anilistId });

    const idByAnilistId = new Map<number, number>(
      saved.map((entry): [number, number] => [entry.anilistId, entry.id]),
    );

    const wanted = new Map<string, { name: string; kind: "genre" | "tag" }>();
    for (const { item } of valid) {
      for (const genre of item.genres) {
        wanted.set(`genre:${genre}`, { name: genre, kind: "genre" });
      }
      for (const tag of item.tags) {
        wanted.set(`tag:${tag.name}`, { name: tag.name, kind: "tag" });
      }
    }

    const tagRows = [...wanted.values()];
    const idByTag = new Map<string, number>();

    if (tagRows.length > 0) {
      await tx.insert(tags).values(tagRows).onConflictDoNothing();

      const savedTags = await tx
        .select({ id: tags.id, name: tags.name, kind: tags.kind })
        .from(tags)
        .where(
          inArray(
            tags.name,
            tagRows.map((tag) => tag.name),
          ),
        );

      for (const tag of savedTags) {
        idByTag.set(`${tag.kind}:${tag.name}`, tag.id);
      }
    }

    await tx.delete(animeTags).where(
      inArray(
        animeTags.animeId,
        saved.map((entry) => entry.id),
      ),
    );

    const links = [];

    for (const { item } of valid) {
      const animeId = idByAnilistId.get(item.id);
      if (animeId === undefined) {
        continue;
      }

      for (const genre of item.genres) {
        const tagId = idByTag.get(`genre:${genre}`);
        if (tagId !== undefined) {
          links.push({ animeId, tagId, rank: null, isSpoiler: false });
        }
      }

      for (const tag of item.tags) {
        const tagId = idByTag.get(`tag:${tag.name}`);
        if (tagId !== undefined) {
          links.push({
            animeId,
            tagId,
            rank: tag.rank,
            isSpoiler: tag.isMediaSpoiler,
          });
        }
      }
    }

    if (links.length > 0) {
      await tx.insert(animeTags).values(links);
    }

    return saved.length;
  });
}

export async function syncSeason(season: Season, year: number) {
  let page = 1;
  let total = 0;

  while (true) {
    const result = await fetchPageWithRetry(season, year, page);
    total += await savePage(result.media);
    console.log(`${season} ${year}: page ${page} saved, ${total} anime so far`);

    if (!result.hasNextPage) {
      break;
    }

    page += 1;
    await sleep(PAUSE_BETWEEN_PAGES_MS);
  }

  return total;
}
