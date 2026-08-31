import { NextRequest, NextResponse } from "next/server";
import { tmdbFetch } from "@/lib/tmdb";

type TMDBResult = {
  id: number;
  media_type: "movie" | "tv" | "person";

  title?: string;
  name?: string;

  poster_path?: string | null;
  backdrop_path?: string | null;

  overview?: string;

  release_date?: string;
  first_air_date?: string;

  vote_average?: number;
};

type TMDBResponse = {
  page: number;
  results: TMDBResult[];
  total_pages: number;
  total_results: number;
};

export async function GET(request: NextRequest) {
  try {
    const query =
      request.nextUrl.searchParams.get("q")?.trim() || "";

    // Empty / very short queries ko TMDB par mat bhejo
    if (query.length < 2) {
      return NextResponse.json({
        results: [],
        total_results: 0,
      });
    }

    const data = await tmdbFetch<TMDBResponse>(
      "/search/multi",
      {
        query,
        include_adult: "false",
        language: "en-US",
        page: "1",
      }
    );

    // Sirf movies aur TV shows
    const results = data.results
      .filter(
        (item) =>
          item.media_type === "movie" ||
          item.media_type === "tv"
      )
      .slice(0, 10);

    return NextResponse.json({
      results,
      total_results: data.total_results,
    });
  } catch (error) {
    console.error("TMDB search error:", error);

    return NextResponse.json(
      {
        error: "Search failed",
      },
      {
        status: 500,
      }
    );
  }
}