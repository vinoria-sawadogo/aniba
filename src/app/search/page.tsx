import Link from "next/link";
import { AnimeCard } from "@/components/anime-card";
import { getFilterTags, searchAnime } from "@/lib/queries/search";

type Props = {
  searchParams: Promise<{
    q?: string;
    tag?: string | string[];
    page?: string;
  }>;
};

type FilterTag = { id: number; name: string };

function toArray(value: string | string[] | undefined) {
  if (value === undefined) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

function TagCheckbox({ tag, checked }: { tag: FilterTag; checked: boolean }) {
  return (
    <label className="flex items-center gap-1 rounded border border-gray-300 px-2 py-1 text-sm">
      <input
        type="checkbox"
        name="tag"
        value={tag.id}
        defaultChecked={checked}
      />
      {tag.name}
    </label>
  );
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const tagIds = toArray(params.tag)
    .map(Number)
    .filter((id) => Number.isInteger(id));
  const page = Math.max(1, Number(params.page) || 1);

  const [{ items, hasNextPage }, filters] = await Promise.all([
    searchAnime({ query, tagIds, page }),
    getFilterTags(),
  ]);

  function pageHref(target: number) {
    const search = new URLSearchParams();
    if (query) {
      search.set("q", query);
    }
    tagIds.forEach((id) => search.append("tag", String(id)));
    search.set("page", String(target));
    return `/search?${search.toString()}`;
  }

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Search</h1>

      <form action="/search" method="get" className="mb-8 space-y-4">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Title"
          className="w-full rounded border border-gray-300 p-2"
        />

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Genres</legend>
          <div className="flex flex-wrap gap-2">
            {filters.genres.map((tag) => (
              <TagCheckbox
                key={tag.id}
                tag={tag}
                checked={tagIds.includes(tag.id)}
              />
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Popular tags</legend>
          <div className="flex flex-wrap gap-2">
            {filters.popular.map((tag) => (
              <TagCheckbox
                key={tag.id}
                tag={tag}
                checked={tagIds.includes(tag.id)}
              />
            ))}
          </div>
        </fieldset>

        <button type="submit" className="rounded bg-black px-4 py-2 text-white">
          Search
        </button>
      </form>

      {items.length === 0 ? (
        <p>No anime found.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {items.map((item) => (
            <AnimeCard key={item.id} item={item} />
          ))}
        </ul>
      )}

      <div className="mt-8 flex items-center justify-between text-sm">
        {page > 1 ? (
          <Link href={pageHref(page - 1)} className="underline">
            Previous page
          </Link>
        ) : (
          <span />
        )}
        <span className="text-gray-500">Page {page}</span>
        {hasNextPage ? (
          <Link href={pageHref(page + 1)} className="underline">
            Next page
          </Link>
        ) : (
          <span />
        )}
      </div>
    </main>
  );
}
