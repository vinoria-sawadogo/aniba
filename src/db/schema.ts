import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  unique,
  boolean,
  index,
  primaryKey,
} from "drizzle-orm/pg-core";
import { authUsers } from "drizzle-orm/supabase";

export const watchStatus = pgEnum("watch_status", [
  "planned",
  "watching",
  "paused",
  "completed",
  "dropped",
]);

export const tagKind = pgEnum("tag_kind", ["genre", "tag"]);

export const profiles = pgTable("profiles", {
  id: uuid("id")
    .primaryKey()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  username: text("username").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
}).enableRLS();

export const anime = pgTable(
  "anime",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    anilistId: integer("anilist_id").notNull().unique(),
    titleRomaji: text("title_romaji").notNull(),
    titleEnglish: text("title_english"),
    coverUrl: text("cover_url"),
    synopsis: text("synopsis"),
    format: text("format"),
    releaseStatus: text("release_status"),
    season: text("season"),
    seasonYear: integer("season_year"),
    episodes: integer("episodes"),
    syncedAt: timestamp("synced_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("anime_season_idx").on(t.seasonYear)],
).enableRLS();

export const tags = pgTable(
  "tags",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    name: text("name").notNull(),
    kind: tagKind("kind").notNull(),
  },
  (t) => [unique().on(t.name, t.kind)],
).enableRLS();

export const animeTags = pgTable(
  "anime_tags",
  {
    animeId: integer("anime_id")
      .notNull()
      .references(() => anime.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
    rank: integer("rank"),
    isSpoiler: boolean("is_spoiler").notNull().default(false),
  },
  (t) => [
    primaryKey({ columns: [t.animeId, t.tagId] }),
    index("anime_tags_tag_id_idx").on(t.tagId),
  ],
).enableRLS();

export const lists = pgTable(
  "lists",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    isPublic: boolean("is_public").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("lists_user_id_idx").on(t.userId)],
).enableRLS();

export const listItems = pgTable(
  "list_items",
  {
    listId: uuid("list_id")
      .notNull()
      .references(() => lists.id, { onDelete: "cascade" }),
    animeId: integer("anime_id")
      .notNull()
      .references(() => anime.id, { onDelete: "restrict" }),
    addedAt: timestamp("added_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.listId, t.animeId] })],
).enableRLS();

export const userAnime = pgTable(
  "user_anime",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    animeId: integer("anime_id")
      .notNull()
      .references(() => anime.id, { onDelete: "restrict" }),
    status: watchStatus("status").notNull(),
    episodesWatched: integer("episodes_watched").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.userId, t.animeId] })],
).enableRLS();

export const scheduleEntries = pgTable(
  "schedule_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    animeId: integer("anime_id")
      .notNull()
      .references(() => anime.id, { onDelete: "restrict" }),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
    episodesPlanned: integer("episodes_planned").notNull().default(1),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [
    index("schedule_entries_user_scheduled_idx").on(t.userId, t.scheduledAt),
  ],
).enableRLS();
