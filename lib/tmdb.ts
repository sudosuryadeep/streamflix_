const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export async function tmdbFetch<T>(
  endpoint: string,
  params: Record<string, string> = {}
): Promise<T> {
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    throw new Error(
      "TMDB_API_KEY is missing from environment variables"
    );
  }

  const url = new URL(
    `${TMDB_BASE_URL}${endpoint}`
  );

  // TMDB v3 API key authentication
  url.searchParams.set("api_key", apiKey);

  // Additional parameters
  Object.entries(params).forEach(
    ([key, value]) => {
      url.searchParams.set(key, value);
    }
  );

  const response = await fetch(
    url.toString(),
    {
      next: {
        revalidate: 3600,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `TMDB request failed: ${response.status}`
    );
  }

  return response.json();
}