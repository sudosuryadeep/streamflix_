import { tmdbFetch } from "@/lib/tmdb";
import Link from "next/link";
import { notFound } from "next/navigation";

type Movie = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  runtime: number | null;
  genres: {
    id: number;
    name: string;
  }[];
};

type PageProps = {
  params: Promise<{
    tmdbId: string;
  }>;
};

export async function generateMetadata({
  params,
}: PageProps) {
  const { tmdbId } = await params;

  try {
    const movie = await tmdbFetch<Movie>(
      `/movie/${tmdbId}`
    );

    const title = `${movie.title} | Streamflix`;

    const description =
      movie.overview ||
      `Watch ${movie.title} on Streamflix.`;

    const image = movie.backdrop_path
      ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
      : movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : undefined;

    const url =
      `https://streamflix.madewith.me/movie/${movie.id}`;

    return {
      title,

      description,

      alternates: {
        canonical: url,
      },

      openGraph: {
        title,
        description,
        url,
        siteName: "Streamflix",
        type: "video.movie",
        images: image
          ? [
              {
                url: image,
                width: 1280,
                height: 720,
                alt: movie.title,
              },
            ]
          : [],
      },

      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: image ? [image] : [],
      },

      robots: {
        index: true,
        follow: true,
      },
    };
  } catch {
    return {
      title: "Movie | Streamflix",
      robots: {
        index: false,
        follow: true,
      },
    };
  }
}

export default async function MoviePage({
  params,
}: PageProps) {
  const { tmdbId } = await params;

  let movie: Movie;

  try {
    movie = await tmdbFetch<Movie>(
      `/movie/${tmdbId}`
    );
  } catch {
    notFound();
  }

  const year =
    movie.release_date?.slice(0, 4) || "";

  const poster = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null;

  const backdrop = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Movie",

    name: movie.title,

    description:
      movie.overview ||
      `Watch ${movie.title} on Streamflix.`,

    image: poster || undefined,

    datePublished:
      movie.release_date || undefined,

    url:
      `https://streamflix.madewith.me/movie/${movie.id}`,

    aggregateRating:
      movie.vote_average > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: movie.vote_average,
            bestRating: 10,
            worstRating: 0,
          }
        : undefined,
  };

  return (
    <main className="min-h-screen bg-[#08080b] text-white">

      {/* STRUCTURED DATA */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />

      {/* HERO */}

      <section className="relative overflow-hidden">

        {backdrop && (
          <div
            className="
              absolute
              inset-0
              bg-cover
              bg-center
              opacity-30
            "
            style={{
              backgroundImage:
                `url(${backdrop})`,
            }}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#08080b] via-[#08080b]/85 to-black/30" />

        <div
          className="
            relative
            mx-auto
            flex
            max-w-7xl
            flex-col
            gap-6
            px-5
            pb-12
            pt-28
            sm:gap-8
            sm:pb-16
            md:flex-row
            md:px-8
            md:pb-24
            md:pt-36
          "
        >

          {/* POSTER */}

          {poster && (
            <div className="mx-auto shrink-0 md:mx-0">

              <img
                src={poster}
                alt={`${movie.title} poster`}
                className="
                  h-[300px]
                  w-[200px]
                  rounded-xl
                  object-cover
                  shadow-2xl
                  sm:h-[360px]
                  sm:w-[240px]
                "
              />

            </div>
          )}


          {/* INFO */}

          <div className="max-w-3xl self-center md:self-end">

            {/* META */}

            <div className="mb-4 flex flex-wrap gap-2 text-xs">

              <span className="rounded-full bg-red-600 px-3 py-1 font-semibold">
                Movie
              </span>

              {year && (
                <span className="rounded-full bg-white/10 px-3 py-1">
                  {year}
                </span>
              )}

              {movie.runtime && (
                <span className="rounded-full bg-white/10 px-3 py-1">
                  {movie.runtime} min
                </span>
              )}

              <span className="rounded-full bg-white/10 px-3 py-1">
                ⭐ {movie.vote_average.toFixed(1)}
              </span>

            </div>


            {/* TITLE */}

            <h1
              className="
                text-4xl
                font-black
                tracking-tight
                sm:text-5xl
                md:text-6xl
              "
            >
              {movie.title}
            </h1>


            {/* GENRES */}

            {movie.genres?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1">

                {movie.genres.map((genre) => (
                  <span
                    key={genre.id}
                    className="text-sm text-white/50"
                  >
                    {genre.name}
                  </span>
                ))}

              </div>
            )}


            {/* DESCRIPTION */}

            <p
              className="
                mt-5
                max-w-2xl
                text-sm
                leading-7
                text-white/60
                sm:text-base
              "
            >
              {movie.overview ||
                "No description available."}
            </p>


            {/* WATCH BUTTON */}

            <a
              href="#watch"
              className="
                mt-7
                inline-flex
                items-center
                gap-2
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
            </a>

          </div>

        </div>

      </section>


      {/* PLAYER */}

      <section
        id="watch"
        className="
          mx-auto
          max-w-7xl
          px-4
          py-8
          sm:px-5
          sm:py-10
          md:px-8
        "
      >

        <div
          className="
            mb-5
            flex
            flex-col
            gap-2
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >

          <h2 className="text-xl font-bold md:text-2xl">
            Watch {movie.title}
          </h2>

          <Link
            href="/movies"
            className="text-sm text-white/50 transition hover:text-white"
          >
            ← Back to Movies
          </Link>

        </div>


        {/* PLAYER */}

        <div
          className="
            relative
            aspect-video
            w-full
            overflow-hidden
            rounded-lg
            bg-black
            shadow-2xl
            sm:rounded-xl
          "
        >

          <iframe
            src={
              `https://www.vidking.net/embed/movie/${movie.id}` +
              `?color=e50914` +
              `&autoPlay=false`
            }
            className="
              absolute
              inset-0
              h-full
              w-full
              border-0
            "
            allowFullScreen
            title={`Watch ${movie.title}`}
          />

        </div>

      </section>


      {/* FOOTER */}

      <footer className="border-t border-white/10 px-5 py-8 md:px-8">

        <div
          className="
            mx-auto
            max-w-7xl
            text-xs
            text-white/35
          "
        >
          Movie metadata provided by TMDB.
        </div>

      </footer>

    </main>
  );
}

