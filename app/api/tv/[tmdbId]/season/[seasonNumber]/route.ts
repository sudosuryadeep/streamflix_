import { NextRequest, NextResponse } from "next/server";
import { tmdbFetch } from "@/lib/tmdb";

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

type SeasonResponse = {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  episodes: Episode[];
};

type Params = {
  params: Promise<{
    tmdbId: string;
    seasonNumber: string;
  }>;
};

export async function GET(
  request: NextRequest,
  { params }: Params
) {
  try {
    const {
      tmdbId,
      seasonNumber,
    } = await params;

    const season = Number(seasonNumber);

    if (
      !Number.isInteger(season) ||
      season < 0
    ) {
      return NextResponse.json(
        { error: "Invalid season number" },
        { status: 400 }
      );
    }

    const data =
      await tmdbFetch<SeasonResponse>(
        `/tv/${tmdbId}/season/${season}`
      );

    return NextResponse.json({
      id: data.id,
      name: data.name,
      season_number: data.season_number,
      episode_count: data.episode_count,
      episodes: data.episodes,
    });
  } catch (error) {
    console.error(
      "TMDB season error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to load season episodes",
      },
      {
        status: 500,
      }
    );
  }
}