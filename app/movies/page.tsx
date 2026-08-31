import { tmdbFetch } from "@/lib/tmdb";
import Link from "next/link";
import MovieCard from "@/components/MovieCard";

type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
};

type MovieResponse = {
  results: Movie[];
  page: number;
  total_pages: number;
};

export const metadata = {
  title: "Movies",
  description:
    "Browse popular and trending movies on Streamflix.",
};

export default async function MoviesPage() {
  const data = await tmdbFetch<MovieResponse>(
    "/movie/popular",
    {
      language: "en-US",
      page: "1",
    }
  );

  return (
    <main className="min-h-screen bg-[#08080b] px-5 pb-16 pt-28 text-white md:px-8">

      <div className="mx-auto max-w-7xl">

        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
            Streamflix
          </p>

          <h1 className="mt-2 text-3xl font-black md:text-4xl">
            Popular Movies
          </h1>

          <p className="mt-2 text-sm text-white/45">
            Discover popular movies and find something to watch.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
  {data.results.map((movie) => (
    <MovieCard
      key={movie.id}
      id={movie.id}
      title={movie.title}
      posterPath={movie.poster_path}
      releaseDate={movie.release_date}
      voteAverage={movie.vote_average}
    />
  ))}
</div>

      </div>

    </main>
  );
}

