import Link from "next/link";

type MovieCardProps = {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate?: string;
  voteAverage: number;
};

export default function MovieCard({
  id,
  title,
  posterPath,
  releaseDate,
  voteAverage,
}: MovieCardProps) {
  const year = releaseDate?.slice(0, 4);

  return (
    <Link
      href={`/movie/${id}`}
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
            alt={`${title} poster`}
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
          {title}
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