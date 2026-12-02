type Item = {
  id: number;
  titleRomaji: string;
  titleEnglish: string | null;
  coverUrl: string | null;
  format: string | null;
  episodes: number | null;
};

export function AnimeCard({ item }: { item: Item }) {
  const title = item.titleEnglish ?? item.titleRomaji;

  return (
    <li>
      {item.coverUrl ? (
        <img
          src={item.coverUrl}
          alt={title}
          loading="lazy"
          className="aspect-[2/3] w-full rounded object-cover"
        />
      ) : (
        <div className="aspect-[2/3] w-full rounded bg-gray-200" />
      )}
      <p className="mt-2 text-sm font-medium">{title}</p>
      <p className="text-xs text-gray-500">
        {item.format} · {item.episodes ?? "?"} eps
      </p>
    </li>
  );
}
