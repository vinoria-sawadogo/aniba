import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import { db } from "@/db";
import { anime, animeTags, tags } from "@/db/schema";

export const PAGE_SIZE = 24;
export const MIN_TAG_RANK = 50;
const MAIN_FORMATS = ["TV", "TV_SHORT", "MOVIE", "ONA", "OVA"];

type SearchInput = {
  query: string;
  tagIds: number[];
  page: number;
};

function relevantLink() {
  return and(
    eq(animeTags.isSpoiler, false),
    or(isNull(animeTags.rank), gte(animeTags.rank, MIN_TAG_RANK)),
  );
}

export async function searchAnime({ query, tagIds, page }: SearchInput) {
  const conditions = [inArray(anime.format, MAIN_FORMATS)];

  if (query !== "") {
    const pattern = `%${query}%`;
    conditions.push(
      or(
        ilike(anime.titleRomaji, pattern),
        ilike(anime.titleEnglish, pattern),
      )!,
    );
  }

  if (tagIds.length > 0) {
    const matching = db
      .select({ animeId: animeTags.animeId })
      .from(animeTags)
      .where(and(inArray(animeTags.tagId, tagIds), relevantLink()))
      .groupBy(animeTags.animeId)
      .having(sql`count(distinct ${animeTags.tagId}) = ${tagIds.length}`);

    conditions.push(inArray(anime.id, matching));
  }

  const rows = await db
    .select({
      id: anime.id,
      titleRomaji: anime.titleRomaji,
      titleEnglish: anime.titleEnglish,
      coverUrl: anime.coverUrl,
      format: anime.format,
      episodes: anime.episodes,
    })
    .from(anime)
    .where(and(...conditions))
    .orderBy(asc(anime.titleRomaji))
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE);

  return {
    items: rows.slice(0, PAGE_SIZE),
    hasNextPage: rows.length > PAGE_SIZE,
  };
}

export async function getFilterTags() {
  const genres = await db
    .select({ id: tags.id, name: tags.name })
    .from(tags)
    .where(eq(tags.kind, "genre"))
    .orderBy(asc(tags.name));

  const popular = await db
    .select({ id: tags.id, name: tags.name })
    .from(tags)
    .innerJoin(animeTags, eq(animeTags.tagId, tags.id))
    .where(and(eq(tags.kind, "tag"), relevantLink()))
    .groupBy(tags.id, tags.name)
    .orderBy(desc(count()), asc(tags.name))
    .limit(40);

  return { genres, popular };
}
