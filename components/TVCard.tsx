import Link from "next/link";

type TVCardProps = {
  id: number;
  name: string;
  posterPath: string | null;
  firstAirDate?: string;
  voteAverage: number;
};

export default function TVCard({
  id,
  name,
  posterPath,
  firstAirDate,
  voteAverage,
}: TVCardProps) {
  const year = firstAirDate?.slice(0, 4);

  return (
    <Link
      href={`/tv/${id}`}
      className="
        group
        overflow-hidden
        rounded-xl
        bg-white/[0.03]
        transition
        hover:-translate-y-1
        hover:bg-white/[0.06]
      "
    >
      <div className="aspect-[2/3] overflow-hidden bg-white/5">
        {posterPath ? (
          <img
            src={`https://image.tmdb.org/t/p/w500${posterPath}`}
            alt={`${name} poster`}
            loading="lazy"
            className="
              h-full
              w-full
              object-cover
              transition
              duration-300
              group-hover:scale-105
            "
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-white/30">
            No Image
          </div>
        )}
      </div>

      <div className="p-3">
        <h2 className="truncate text-sm font-semibold">
          {name}
        </h2>

        <div className="mt-1 flex items-center justify-between text-xs text-white/40">
          <span>{year || "N/A"}</span>

          <span>
            ⭐ {voteAverage.toFixed(1)}
          </span>
        </div>
      </div>
    </Link>
  );
}