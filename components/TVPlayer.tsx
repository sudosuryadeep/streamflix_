
"use client";

import { useEffect, useMemo, useState } from "react";

type Episode = {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  air_date: string | null;
  still_path: string | null;
  vote_average: number;
};

type Season = {
  season_number: number;
  name: string;
  episode_count: number;
};

type TVPlayerProps = {
  tmdbId: number;
  seasons: Season[];
};

export default function TVPlayer({
  tmdbId,
  seasons,
}: TVPlayerProps) {
  const availableSeasons = useMemo(
    () =>
      seasons.filter(
        (item) =>
          item.season_number > 0 &&
          item.episode_count > 0
      ),
    [seasons]
  );

  const [season, setSeason] = useState(
    availableSeasons[0]?.season_number ?? 1
  );

  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [episode, setEpisode] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadEpisodes() {
      try {
        setLoading(true);
        setError("");
        setEpisodes([]);

        const response = await fetch(
          `/api/tv/${tmdbId}/season/${season}`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            `Failed to load episodes: ${response.status}`
          );
        }

        const data = await response.json();

        const loadedEpisodes: Episode[] =
          data.episodes || [];

        setEpisodes(loadedEpisodes);

        setEpisode(
          loadedEpisodes[0]?.episode_number ?? 1
        );
      } catch (err) {
        if (
          err instanceof DOMException &&
          err.name === "AbortError"
        ) {
          return;
        }

        console.error(
          "Episode loading error:",
          err
        );

        setEpisodes([]);
        setError(
          "Unable to load episodes. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }

    loadEpisodes();

    return () => {
      controller.abort();
    };
  }, [tmdbId, season]);

  const selectedEpisode =
    episodes.find(
      (item) =>
        item.episode_number === episode
    ) ?? null;

  const currentIndex = episodes.findIndex(
    (item) =>
      item.episode_number === episode
  );

  const hasPrevious =
    currentIndex > 0;

  const hasNext =
    currentIndex >= 0 &&
    currentIndex < episodes.length - 1;

  const playerUrl =
    `https://www.vidking.net/embed/tv/` +
    `${tmdbId}/${season}/${episode}` +
    `?color=e50914` +
    `&autoPlay=false` +
    `&nextEpisode=true` +
    `&episodeSelector=true`;

  function goPrevious() {
    if (!hasPrevious) return;

    const previous =
      episodes[currentIndex - 1];

    setEpisode(previous.episode_number);
  }

  function goNext() {
    if (!hasNext) return;

    const next =
      episodes[currentIndex + 1];

    setEpisode(next.episode_number);
  }

  return (
    <div className="space-y-5">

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
          key={`${season}-${episode}`}
          src={playerUrl}
          className="
            absolute
            inset-0
            h-full
            w-full
            border-0
          "
          allowFullScreen
          title={
            selectedEpisode
              ? `Watch ${selectedEpisode.name}`
              : `Season ${season} Episode ${episode}`
          }
        />
      </div>


      {/* CONTROLS */}

      <div
        className="
          rounded-xl
          border
          border-white/10
          bg-white/[0.03]
          p-4
          sm:p-5
        "
      >

        {/* SEASON + EPISODE */}

        <div
          className="
            grid
            gap-4
            md:grid-cols-2
          "
        >

          {/* SEASON */}

          <div>
            <label
              htmlFor="season"
              className="
                mb-2
                block
                text-xs
                font-medium
                text-white/50
              "
            >
              Season
            </label>

            <select
              id="season"
              value={season}
              onChange={(event) => {
                setSeason(
                  Number(event.target.value)
                );
              }}
              disabled={
                availableSeasons.length === 0
              }
              className="
                w-full
                rounded-lg
                border
                border-white/10
                bg-[#15151b]
                px-4
                py-3
                text-sm
                text-white
                outline-none
                transition
                focus:border-red-500
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {availableSeasons.map(
                (item) => (
                  <option
                    key={item.season_number}
                    value={item.season_number}
                  >
                    {item.name} —{" "}
                    {item.episode_count} Episodes
                  </option>
                )
              )}
            </select>
          </div>


          {/* EPISODE */}

          <div>
            <label
              htmlFor="episode"
              className="
                mb-2
                block
                text-xs
                font-medium
                text-white/50
              "
            >
              Episode
            </label>

            <select
              id="episode"
              value={episode}
              disabled={
                loading ||
                episodes.length === 0
              }
              onChange={(event) => {
                setEpisode(
                  Number(event.target.value)
                );
              }}
              className="
                w-full
                rounded-lg
                border
                border-white/10
                bg-[#15151b]
                px-4
                py-3
                text-sm
                text-white
                outline-none
                transition
                focus:border-red-500
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {loading ? (
                <option>
                  Loading episodes...
                </option>
              ) : (
                episodes.map((item) => (
                  <option
                    key={item.id}
                    value={item.episode_number}
                  >
                    E
                    {String(
                      item.episode_number
                    ).padStart(2, "0")}{" "}
                    — {item.name}
                  </option>
                ))
              )}
            </select>
          </div>

        </div>


        {/* PREVIOUS / NEXT */}

        <div
          className="
            mt-4
            flex
            gap-3
          "
        >

          <button
            type="button"
            onClick={goPrevious}
            disabled={!hasPrevious}
            className="
              flex-1
              rounded-lg
              border
              border-white/10
              bg-white/[0.04]
              px-4
              py-3
              text-sm
              font-semibold
              text-white
              transition
              hover:bg-white/[0.08]
              disabled:cursor-not-allowed
              disabled:opacity-30
            "
          >
            ← Previous
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={!hasNext}
            className="
              flex-1
              rounded-lg
              bg-red-600
              px-4
              py-3
              text-sm
              font-semibold
              text-white
              transition
              hover:bg-red-500
              disabled:cursor-not-allowed
              disabled:opacity-30
            "
          >
            Next →
          </button>

        </div>


        {/* EPISODE INFO */}

        {selectedEpisode && (
          <div
            className="
              mt-5
              border-t
              border-white/10
              pt-5
            "
          >

            <div
              className="
                flex
                flex-wrap
                items-center
                gap-x-2
                gap-y-1
                text-xs
                text-white/40
              "
            >
              <span>
                S{season} · E
                {String(
                  selectedEpisode.episode_number
                ).padStart(2, "0")}
              </span>

              {selectedEpisode.air_date && (
                <span>
                  • {selectedEpisode.air_date}
                </span>
              )}

              {selectedEpisode.vote_average > 0 && (
                <span>
                  • ⭐{" "}
                  {selectedEpisode.vote_average.toFixed(
                    1
                  )}
                </span>
              )}
            </div>

            <h3
              className="
                mt-2
                text-base
                font-bold
                text-white
                sm:text-lg
              "
            >
              {selectedEpisode.name}
            </h3>

            {selectedEpisode.overview && (
              <p
                className="
                  mt-2
                  max-w-3xl
                  text-sm
                  leading-6
                  text-white/50
                "
              >
                {selectedEpisode.overview}
              </p>
            )}

          </div>
        )}


        {/* LOADING */}

        {loading && (
          <div className="mt-4 text-xs text-white/40">
            Loading episodes...
          </div>
        )}


        {/* ERROR */}

        {error && (
          <div
            className="
              mt-4
              rounded-lg
              border
              border-red-500/20
              bg-red-500/10
              px-4
              py-3
              text-sm
              text-red-300
            "
          >
            {error}
          </div>
        )}

      </div>

    </div>
  );
}
