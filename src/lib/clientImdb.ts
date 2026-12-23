export interface ClientSearchResult {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}

const TMDB_PUBLIC_KEY = "524c16f6e2a0a13c49ff7b99d27b5efb";
const searchMemoryCache = new Map<string, ClientSearchResult[]>();

/**
 * Queries IMDb's public suggestion CDN directly from the browser (0 Vercel CDN requests).
 * Falls back to `/api/imdb-search` only if the direct browser request fails.
 */
export async function searchImdbDirect(
  rawQuery: string,
  signal?: AbortSignal,
): Promise<{ Response: "True" | "False"; Search?: ClientSearchResult[] }> {
  const query = rawQuery.trim();
  if (!query) return { Response: "False" };

  const cacheKey = query.toLowerCase();
  const cached = searchMemoryCache.get(cacheKey);
  if (cached) {
    return cached.length > 0
      ? { Response: "True", Search: cached }
      : { Response: "False" };
  }

  const firstChar = query.charAt(0).toLowerCase();
  const bucket = /^[a-z0-9]$/.test(firstChar) ? firstChar : "x";
  const directUrl = `https://v3.sg.media-imdb.com/suggestion/${bucket}/${encodeURIComponent(query)}.json?includeVideos=1`;

  try {
    const res = await fetch(directUrl, {
      signal,
      headers: { Accept: "application/json, text/plain, */*" },
    });
    if (res.ok) {
      const data = await res.json();
      const results: ClientSearchResult[] = (data?.d || [])
        .filter((item: any) => typeof item?.id === "string" && item.id.startsWith("tt"))
        .map((item: any) => ({
          Title: item.l || "Unknown Title",
          Year: item.y ? String(item.y) : "N/A",
          imdbID: item.id,
          Type: item.qid || "movie",
          Poster: item.i?.imageUrl || "N/A",
        }));

      if (results.length > 0) {
        searchMemoryCache.set(cacheKey, results);
        return { Response: "True", Search: results };
      }
    }
  } catch (err: any) {
    if (err?.name === "AbortError") throw err;
  }

  // Fallback to backend only if direct IMDb suggestion failed or returned empty (e.g. typo correction)
  const fallbackRes = await fetch(`/api/imdb-search?q=${encodeURIComponent(query)}`, {
    signal,
  });
  if (!fallbackRes.ok) return { Response: "False" };
  const fallbackData = await fallbackRes.json();
  if (fallbackData?.Response === "True" && Array.isArray(fallbackData.Search)) {
    searchMemoryCache.set(cacheKey, fallbackData.Search);
    return fallbackData;
  }
  return { Response: "False" };
}

function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 3500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(url, { ...init, signal: controller.signal }).finally(() =>
    clearTimeout(timer),
  );
}

/**
 * Resolves an IMDb ID (tt...) to a TMDB ID without hitting Vercel `/api/tmdb-proxy`
 * unless client-side Wikidata SPARQL and direct TMDB both fail.
 */
export async function resolveTmdbFromImdbClient(imdbId: string): Promise<string | null> {
  const cacheKey = `tmdb_map_${imdbId}`;
  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return cached;
  } catch {
    // ignore storage errors
  }

  const sparqlQuery = `SELECT ?tmdbId WHERE { ?movie wdt:P345 "${imdbId}". { ?movie wdt:P4947 ?tmdbId. } UNION { ?movie wdt:P4983 ?tmdbId. } } LIMIT 1`;
  const wdUrl = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparqlQuery)}`;
  const directTmdbUrl = `https://api.themoviedb.org/3/find/${encodeURIComponent(imdbId)}?api_key=${TMDB_PUBLIC_KEY}&external_source=imdb_id`;

  const wdPromise = fetchWithTimeout(
    wdUrl,
    { headers: { Accept: "application/sparql-results+json" } },
    3500,
  )
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((d) => {
      const val = d?.results?.bindings?.[0]?.tmdbId?.value;
      return val ? String(val) : Promise.reject();
    });

  const directTmdbPromise = fetchWithTimeout(directTmdbUrl, {}, 2500)
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((d) => {
      const val = d?.movie_results?.[0]?.id || d?.tv_results?.[0]?.id;
      return val ? String(val) : Promise.reject();
    });

  let resolved: string | null = null;
  try {
    resolved = await Promise.any([wdPromise, directTmdbPromise]);
  } catch {
    // Both client-side resolvers failed (e.g., ISP-blocked TMDB + missing Wikidata item) -> fallback to Vercel proxy
    try {
      const proxyRes = await fetchWithTimeout(
        `/api/tmdb-proxy?path=/find/${encodeURIComponent(imdbId)}&external_source=imdb_id`,
        {},
        3500,
      );
      if (proxyRes.ok) {
        const d = await proxyRes.json();
        const val = d?.movie_results?.[0]?.id || d?.tv_results?.[0]?.id;
        if (val) resolved = String(val);
      }
    } catch {
      resolved = null;
    }
  }

  if (resolved) {
    try {
      sessionStorage.setItem(cacheKey, resolved);
    } catch {
      // ignore storage errors
    }
  }
  return resolved;
}
