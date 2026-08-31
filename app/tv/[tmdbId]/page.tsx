
import { tmdbFetch } from "@/lib/tmdb";
import Link from "next/link";
import { notFound } from "next/navigation";
import TVPlayer from "@/components/TVPlayer";

type TVShow = {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  number_of_seasons: number;
  number_of_episodes: number;

  genres: {
    id: number;
    name: string;
  }[];

  seasons: {
    id: number;
    name: string;
    season_number: number;
    episode_count: number;
    poster_path: string | null;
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
    const show = await tmdbFetch<TVShow>(
      `/tv/${tmdbId}`
    );

    const title = `${show.name} | Streamflix`;

    const description =
      show.overview ||
      `Watch ${show.name} on Streamflix.`;

    const image = show.backdrop_path
      ? `https://image.tmdb.org/t/p/original${show.backdrop_path}`
      : show.poster_path
        ? `https://image.tmdb.org/t/p/w500${show.poster_path}`
        : undefined;

    const url =
      `https://streamflix.madewith.me/tv/${show.id}`;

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
        type: "video.tv_show",
        images: image
          ? [
              {
                url: image,
                width: 1280,
                height: 720,
                alt: show.name,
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
      title: "TV Show | Streamflix",
      robots: {
        index: false,
        follow: true,
      },
    };
  }
}

export default async function TVPage({
  params,
}: PageProps) {
  const { tmdbId } = await params;

  let show: TVShow;

  try {
    show = await tmdbFetch<TVShow>(
      `/tv/${tmdbId}`
    );
  } catch {
    notFound();
  }

  const year =
    show.first_air_date?.slice(0, 4) || "";

  const poster = show.poster_path
    ? `https://image.tmdb.org/t/p/w500${show.poster_path}`
    : null;

  const backdrop = show.backdrop_path
    ? `https://image.tmdb.org/t/p/original${show.backdrop_path}`
    : null;

  /*
   * Season 0 = Specials.
   * Keep normal seasons only.
   */
  const seasons =
    show.seasons?.filter(
      (season) =>
        season.season_number > 0
    ) || [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TVSeries",

    name: show.name,

    description:
      show.overview ||
      `Watch ${show.name} on Streamflix.`,

    image: poster || undefined,

    url:
      `https://streamflix.madewith.me/tv/${show.id}`,

    startDate:
      show.first_air_date || undefined,

    numberOfSeasons:
      show.number_of_seasons,

    numberOfEpisodes:
      show.number_of_episodes,

    aggregateRating:
      show.vote_average > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: show.vote_average,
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

        <div
          className="
            absolute
            inset-0
            bg-gradient-to-t
            from-[#08080b]
            via-[#08080b]/85
            to-black/30
          "
        />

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
                alt={`${show.name} poster`}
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
                TV Series
              </span>

              {year && (
                <span className="rounded-full bg-white/10 px-3 py-1">
                  {year}
                </span>
              )}

              <span className="rounded-full bg-white/10 px-3 py-1">
                {show.number_of_seasons}{" "}
                {show.number_of_seasons === 1
                  ? "Season"
                  : "Seasons"}
              </span>

              <span className="rounded-full bg-white/10 px-3 py-1">
                ⭐ {show.vote_average.toFixed(1)}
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
              {show.name}
            </h1>


            {/* GENRES */}

            {show.genres?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1">

                {show.genres.map((genre) => (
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
              {show.overview ||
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


      {/* WATCH */}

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
            Watch {show.name}
          </h2>

          <Link
            href="/tv"
            className="
              text-sm
              text-white/50
              transition
              hover:text-white
            "
          >
            ← Back to TV Shows
          </Link>

        </div>


        {/* TV PLAYER */}

        <TVPlayer
          tmdbId={show.id}
          seasons={seasons}
        />

      </section>


      {/* FOOTER */}

      <footer className="border-t border-white/10 px-5 py-8 md:px-8">

        <div className="mx-auto max-w-7xl text-xs text-white/35">
          TV metadata provided by TMDB.
        </div>

      </footer>

    </main>
  );
}

