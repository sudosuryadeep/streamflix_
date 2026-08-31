import { tmdbFetch } from "@/lib/tmdb";
import Link from "next/link";

type SearchResult = {
  id: number;
  media_type: "movie" | "tv" | "person";

  title?: string;
  name?: string;

  poster_path?: string | null;
  overview?: string;

  release_date?: string;
  first_air_date?: string;

  vote_average?: number;
};

type SearchResponse = {
  results: SearchResult[];
  total_results: number;
  total_pages: number;
  page: number;
};

type PageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export async function generateMetadata({
  searchParams,
}: PageProps) {
  const { q } = await searchParams;

  const query = q?.trim() || "";

  return {
    title: query
      ? `Search results for "${query}"`
      : "Search",
    description: query
      ? `Search movies and TV shows for "${query}" on Streamflix.`
      : "Search movies and TV shows on Streamflix.",
  };
}

export default async function SearchPage({
  searchParams,
}: PageProps) {
  const { q } = await searchParams;

  const query = q?.trim() || "";

  if (!query) {
    return (
      <main className="min-h-screen bg-[#08080b] px-5 pb-16 pt-32 text-white md:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-black">
            Search
          </h1>

          <p className="mt-3 text-white/50">
            Search for a movie or TV show.
          </p>
        </div>
      </main>
    );
  }

  let data: SearchResponse;

  try {
    data = await tmdbFetch<SearchResponse>(
      "/search/multi",
      {
        query,
        include_adult: "false",
        language: "en-US",
        page: "1",
      }
    );
  } catch (error) {
    console.error(
      "Search page error:",
      error
    );

    return (
      <main className="min-h-screen bg-[#08080b] px-5 pb-16 pt-32 text-white md:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-black">
            Search failed
          </h1>

          <p className="mt-3 text-white/50">
            Something went wrong while searching.
          </p>
        </div>
      </main>
    );
  }

  const results = data.results.filter(
    (item) =>
      item.media_type === "movie" ||
      item.media_type === "tv"
  );

  return (
    <main className="min-h-screen bg-[#08080b] px-5 pb-16 pt-32 text-white md:px-8">

      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="mb-8">

          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
            Streamflix Search
          </p>

          <h1 className="mt-2 text-3xl font-black md:text-4xl">
            Results for{" "}
            <span className="text-white/50">
              "{query}"
            </span>
          </h1>

          <p className="mt-2 text-sm text-white/40">
            {data.total_results} results found
          </p>

        </div>


        {/* RESULTS */}

        {results.length === 0 ? (

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center">

            <div className="text-4xl">
              🔍
            </div>

            <h2 className="mt-4 text-xl font-bold">
              No results found
            </h2>

            <p className="mt-2 text-sm text-white/40">
              Try another movie or TV show name.
            </p>

          </div>

        ) : (

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">

            {results.map((item) => {

              const title =
                item.title ||
                item.name ||
                "Unknown";

              const date =
                item.media_type === "movie"
                  ? item.release_date
                  : item.first_air_date;

              const year =
                date?.slice(0, 4);

              const href =
                item.media_type === "movie"
                  ? `/movie/${item.id}`
                  : `/tv/${item.id}`;

              return (
                <Link
                  key={`${item.media_type}-${item.id}`}
                  href={href}
                  className="
                    group
                    overflow-hidden
                    rounded-xl
                    bg-white/[0.03]
                  "
                >

                  {/* POSTER */}

                  <div className="aspect-[2/3] overflow-hidden bg-white/5">

                    {item.poster_path ? (
                      <img
                        src={
                          `https://image.tmdb.org/t/p/w500${item.poster_path}`
                        }
                        alt={title}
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


                  {/* INFO */}

                  <div className="p-3">

                    <h2 className="truncate text-sm font-semibold">
                      {title}
                    </h2>

                    <div className="mt-1 flex items-center justify-between gap-2 text-xs text-white/40">

                      <span>
                        {item.media_type === "movie"
                          ? "Movie"
                          : "TV"}
                        {year
                          ? ` • ${year}`
                          : ""}
                      </span>

                      {item.vote_average &&
                        item.vote_average > 0 && (
                          <span>
                            ⭐{" "}
                            {item.vote_average.toFixed(
                              1
                            )}
                          </span>
                        )}

                    </div>

                  </div>

                </Link>
              );
            })}

          </div>

        )}

      </div>

    </main>
  );
}