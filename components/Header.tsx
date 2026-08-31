import Link from "next/link";
import SearchBar from "@/components/SearchBar";

export default function Header() {
  return (
    <header className="absolute left-0 right-0 top-0 z-50">

      <div
        className="
          mx-auto
          flex
          max-w-7xl
          items-center
          gap-3
          px-4
          py-4
          sm:gap-5
          sm:px-5
          sm:py-5
          md:gap-6
          md:px-8
        "
      >

        {/* LOGO */}

        <Link
          href="/"
          aria-label="Streamflix Home"
          className="
            shrink-0
            text-2xl
            font-black
            tracking-tight
            sm:text-2xl
          "
        >
          <span className="text-white">Stream</span>
          <span className="text-red-500">flix</span>
        </Link>


        {/* DESKTOP NAV */}

        <nav
          className="
            hidden
            items-center
            gap-5
            text-sm
            text-white/60
            md:flex
            md:gap-6
          "
        >
          <Link
            href="/"
            className="text-white transition hover:text-white"
          >
            Home
          </Link>

          <Link
            href="/movies"
            className="transition hover:text-white"
          >
            Movies
          </Link>

          <Link
            href="/tv"
            className="transition hover:text-white"
          >
            TV Shows
          </Link>
        </nav>


        {/* SEARCH */}

        <div
          className="
            ml-auto
            min-w-0
            flex-1
            md:flex-none
            md:w-full
            md:max-w-md
          "
        >
          <SearchBar />
        </div>

      </div>

    </header>
  );
}
