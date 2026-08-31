import SearchBar from "@/components/SearchBar";
import { tmdbFetch } from "@/lib/tmdb";
import Link from "next/link";

type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
};

type MovieResponse = {
  results: Movie[];
};

export default async function Home() {
  const data = await tmdbFetch<MovieResponse>(
    "/trending/movie/week"
  );

  const movies = data.results || [];

  const featured = movies[0];

  return (
    <main className="min-h-screen bg-[#08080b] text-white">

      {/* HEADER */}




      {/* HERO */}

      {featured && (
        <section className="relative min-h-[680px] overflow-hidden">

          {featured.backdrop_path && (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  `url(https://image.tmdb.org/t/p/original${featured.backdrop_path})`,
              }}
            />
          )}

          <div className="absolute inset-0 bg-black/55" />

          <div className="absolute inset-0 bg-gradient-to-t from-[#08080b] via-[#08080b]/50 to-black/20" />

          <div className="relative mx-auto flex min-h-[680px] max-w-7xl items-end px-5 pb-20 pt-40 md:px-8">

            <div className="max-w-2xl">

              <div className="mb-4 flex items-center gap-3 text-xs text-white/60">
                <span className="rounded-full bg-red-600 px-3 py-1 font-semibold text-white">
                  Trending
                </span>

                <span>
                  Movie
                </span>

                <span>
                  ⭐ {featured.vote_average.toFixed(1)}
                </span>
              </div>

              <h1 className="text-5xl font-black tracking-tight md:text-7xl">
                {featured.title}
              </h1>

              <p className="mt-5 line-clamp-3 text-sm leading-7 text-white/60 md:text-base">
                {featured.overview}
              </p>

              <div className="mt-7 flex gap-3">

                <Link
                  href={`/movie/${featured.id}`}
                  className="
                    rounded-lg
                    bg-red-600
                    px-6
                    py-3
                    text-sm
                    font-bold
                    transition
                    hover:bg-red-500
                  "
                >
                  ▶ Watch Now
                </Link>

                <Link
                  href={`/movie/${featured.id}`}
                  className="
                    rounded-lg
                    bg-white/10
                    px-6
                    py-3
                    text-sm
                    font-semibold
                    backdrop-blur
                    transition
                    hover:bg-white/20
                  "
                >
                  More Info
                </Link>

              </div>

            </div>

          </div>

        </section>
      )}


      {/* TRENDING */}

      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">

        <div className="mb-6 flex items-end justify-between">

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
              Discover
            </p>

            <h2 className="mt-1 text-2xl font-bold">
              Trending Movies
            </h2>
          </div>

        </div>


        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">

          {movies.slice(0, 12).map(
            (movie) => (
              <Link
                key={movie.id}
                href={`/movie/${movie.id}`}
                className="
                  group
                  overflow-hidden
                  rounded-xl
                  bg-white/[0.03]
                "
              >

                <div className="aspect-[2/3] overflow-hidden bg-white/5">

                  {movie.poster_path ? (
                    <img
                      src={
                        `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                      }
                      alt={movie.title}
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

                  <h3 className="truncate text-sm font-semibold">
                    {movie.title}
                  </h3>

                  <p className="mt-1 text-xs text-white/40">
                    ⭐ {movie.vote_average.toFixed(1)}
                  </p>

                </div>

              </Link>
            )
          )}

        </div>

      </section>


      {/* FOOTER */}

      <footer className="border-t border-white/10 px-5 py-8 md:px-8">

        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between">

          <span>
            © {new Date().getFullYear()} Streamflix
          </span>

          <span>
            Movie and TV metadata provided by TMDB.
          </span>

        </div>

      </footer>

    </main>
  );
}