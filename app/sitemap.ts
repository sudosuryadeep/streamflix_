import type { MetadataRoute } from "next";
import { tmdbFetch } from "@/lib/tmdb";

const BASE_URL = "https://streamflix.madewith.me";

type Movie = {
  id: number;
};

type TVShow = {
  id: number;
};

type MovieResponse = {
  results: Movie[];
};

type TVResponse = {
  results: TVShow[];
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  try {
    const [movies, tv] = await Promise.all([
      tmdbFetch<MovieResponse>("/trending/movie/week"),
      tmdbFetch<TVResponse>("/trending/tv/week"),
    ]);

    const staticPages: MetadataRoute.Sitemap = [
      {
        url: BASE_URL,
        lastModified: now,
        changeFrequency: "daily",
        priority: 1,
      },
      {
        url: `${BASE_URL}/movies`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.9,
      },
      {
        url: `${BASE_URL}/tv`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.9,
      },
    ];

    const moviePages: MetadataRoute.Sitemap =
      (movies.results || []).map((movie) => ({
        url: `${BASE_URL}/movie/${movie.id}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    const tvPages: MetadataRoute.Sitemap =
      (tv.results || []).map((show) => ({
        url: `${BASE_URL}/tv/${show.id}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    return [
      ...staticPages,
      ...moviePages,
      ...tvPages,
    ];
  } catch (error) {
    console.error("Sitemap error:", error);

    return [
      {
        url: BASE_URL,
        lastModified: now,
        changeFrequency: "daily",
        priority: 1,
      },
      {
        url: `${BASE_URL}/movies`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.9,
      },
      {
        url: `${BASE_URL}/tv`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.9,
      },
    ];
  }
}