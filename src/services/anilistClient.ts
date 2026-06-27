import { ANILIST_URL } from "../lib/constants";

export async function anilistFetch<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`AniList error: ${response.status}`);
  }

  const json: { data: T } = await response.json();
  return json.data;
}
