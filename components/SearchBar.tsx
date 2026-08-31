"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

type SearchResult = {
  id: number;
  media_type: "movie" | "tv";
  title?: string;
  name?: string;
  poster_path?: string | null;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
};

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /*
   * Debounced search
   */
  useEffect(() => {
    const value = query.trim();

    if (value.length < 2) {
      setResults([]);
      setOpen(false);
      setLoading(false);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setOpen(true);
        setActiveIndex(-1);

        const response = await fetch(
          `/api/search?q=${encodeURIComponent(value)}`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            `Search failed: ${response.status}`
          );
        }

        const data = await response.json();

        setResults(data.results || []);
        setOpen(true);
      } catch (error) {
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          return;
        }

        console.error("Search error:", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  /*
   * Close dropdown when clicking outside
   */
  useEffect(() => {
    function handleClickOutside(
      event: MouseEvent
    ) {
      if (
        searchRef.current &&
        !searchRef.current.contains(
          event.target as Node
        )
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  /*
   * Keyboard navigation
   */
  function handleKeyDown(
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (!open || results.length === 0) {
      if (event.key === "Escape") {
        setOpen(false);
      }

      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveIndex((current) =>
        current < results.length - 1
          ? current + 1
          : 0
      );

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((current) =>
        current > 0
          ? current - 1
          : results.length - 1
      );

      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (activeIndex >= 0) {
        const item = results[activeIndex];

        if (item) {
          openResult(item);
        }
      }
    }
  }

  /*
   * Open movie / TV page
   */
  function openResult(
    item: SearchResult
  ) {
    const type = item.media_type;

    setOpen(false);

    setQuery(
      item.title ||
        item.name ||
        ""
    );

    if (type === "movie") {
      window.location.href =
        `/movie/${item.id}`;
    } else {
      window.location.href =
        `/tv/${item.id}`;
    }
  }

  /*
   * Search button
   */
  function handleSubmit(
    event: React.FormEvent
  ) {
    event.preventDefault();

    const value = query.trim();

    if (!value) {
      inputRef.current?.focus();
      return;
    }

    window.location.href =
      `/search?q=${encodeURIComponent(value)}`;
  }

  return (
    <div
      ref={searchRef}
      className="relative w-full max-w-2xl"
    >
      <form
        onSubmit={handleSubmit}
        className="relative"
      >
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) =>
            setQuery(event.target.value)
          }
          onFocus={() => {
            if (
              query.trim().length >= 2
            ) {
              setOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search movies & TV shows..."
          autoComplete="off"
          spellCheck={false}
          className="
            h-12
            w-full
            rounded-full
            border
            border-white/10
            bg-white/5
            px-5
            pr-14
            text-sm
            text-white
            outline-none
            placeholder:text-white/40
            transition
            focus:border-red-500/70
            focus:bg-white/[0.07]
            focus:ring-4
            focus:ring-red-500/10
          "
          aria-label="Search movies and TV shows"
          aria-autocomplete="list"
          aria-expanded={open}
        />

        <button
          type="submit"
          aria-label="Search"
          className="
            absolute
            right-1.5
            top-1.5
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-full
            bg-red-600
            text-white
            transition
            hover:bg-red-500
            active:scale-95
          "
        >
          🔍
        </button>
      </form>

      {open && (
        <div
          className="
            absolute
            left-0
            right-0
            top-[calc(100%+10px)]
            z-50
            overflow-hidden
            rounded-2xl
            border
            border-white/10
            bg-[#111116]
            shadow-2xl
          "
        >
          {loading ? (
            <div className="px-5 py-6 text-center text-sm text-white/50">
              Searching...
            </div>
          ) : results.length === 0 ? (
            <div className="px-5 py-6 text-center text-sm text-white/50">
              No movies or TV shows found.
            </div>
          ) : (
            <div className="max-h-[460px] overflow-y-auto p-2">
              {results.map(
                (item, index) => {
                  const title =
                    item.title ||
                    item.name ||
                    "Unknown title";

                  const date =
                    item.media_type === "movie"
                      ? item.release_date
                      : item.first_air_date;

                  const year =
                    date?.slice(0, 4);

                  const type =
                    item.media_type === "movie"
                      ? "Movie"
                      : "TV";

                  const poster =
                    item.poster_path
                      ? `https://image.tmdb.org/t/p/w185${item.poster_path}`
                      : null;

                  return (
                    <button
                      key={`${item.media_type}-${item.id}`}
                      type="button"
                      onClick={() =>
                        openResult(item)
                      }
                      onMouseEnter={() =>
                        setActiveIndex(index)
                      }
                      className={`
                        flex
                        w-full
                        gap-3
                        rounded-xl
                        p-2
                        text-left
                        transition
                        ${
                          activeIndex === index
                            ? "bg-white/10"
                            : "hover:bg-white/[0.06]"
                        }
                      `}
                    >
                      {poster ? (
                        <img
                          src={poster}
                          alt=""
                          className="
                            h-16
                            w-11
                            shrink-0
                            rounded-md
                            object-cover
                            bg-white/5
                          "
                        />
                      ) : (
                        <div
                          className="
                            flex
                            h-16
                            w-11
                            shrink-0
                            items-center
                            justify-center
                            rounded-md
                            bg-white/5
                            text-xs
                            text-white/30
                          "
                        >
                          ?
                        </div>
                      )}

                      <div className="min-w-0 py-1">
                        <div className="truncate text-sm font-semibold text-white">
                          {title}
                        </div>

                        <div className="mt-1 text-xs text-white/45">
                          {type}
                          {year
                            ? ` • ${year}`
                            : ""}
                        </div>

                        {item.overview && (
                          <div className="mt-1 line-clamp-2 text-xs leading-5 text-white/35">
                            {item.overview}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                }
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}