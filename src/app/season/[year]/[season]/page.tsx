import Link from "next/link";
import { notFound } from "next/navigation";
import { getSeasonAnime } from "@/lib/queries/anime";
import { AnimeCard } from "@/components/anime-card";

const SEASONS = ["winter", "spring", "summer", "fall"] as const;
type SeasonSlug = (typeof SEASONS)[number];

function shiftSeason(year: number, season: SeasonSlug, step: 1 | -1) {
  const position = SEASONS.indexOf(season) + step;

  if (position < 0) {
    return { year: year - 1, season: SEASONS[3] };
  }
  if (position > 3) {
    return { year: year + 1, season: SEASONS[0] };
  }
  return { year, season: SEASONS[position] };
}

type Props = {
  params: Promise<{ year: string; season: string }>;
};

export default async function SeasonPage({ params }: Props) {
  const { year: yearParam, season: seasonParam } = await params;
  const year = Number(yearParam);

  if (!Number.isInteger(year) || !SEASONS.includes(seasonParam as SeasonSlug)) {
    notFound();
  }

  const season = seasonParam as SeasonSlug;
  const items = await getSeasonAnime(season, year);
  const previous = shiftSeason(year, season, -1);
  const next = shiftSeason(year, season, 1);
  const title = `${season.charAt(0).toUpperCase()}${season.slice(1)} ${year}`;

  return (
    <main className="mx-auto max-w-6xl p-6">
      <div className="mb-2 flex items-center justify-between">
        <Link
          href={`/season/${previous.year}/${previous.season}`}
          className="text-sm underline"
        >
          Previous season
        </Link>
        <h1 className="text-2xl font-bold">{title}</h1>
        <Link
          href={`/season/${next.year}/${next.season}`}
          className="text-sm underline"
        >
          Next season
        </Link>
      </div>

      <p className="mb-6 text-center text-sm text-gray-500">
        {items.length} anime
      </p>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {items.map((item) => (
          <AnimeCard key={item.id} item={item} />
        ))}
      </ul>
    </main>
  );
}
