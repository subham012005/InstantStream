import { NextResponse } from "next/server";

const TMDB_API_KEY = "524c16f6e2a0a13c49ff7b99d27b5efb";
const TMDB_BASE = "https://api.themoviedb.org/3";
const BELOW_FOLD_URL = "https://ghostflix.cx/api/home/below-fold";

export const revalidate = 1800;

function toWsrv(tmdbUrl: string, width?: number, quality = 60): string {
  const wParam = width ? `&w=${width}` : "";
  return `https://wsrv.nl/?url=${encodeURIComponent(tmdbUrl)}&output=webp&q=${quality}${wParam}&n=-1`;
}

function toPoster(path?: string | null): string {
  if (!path) return "";
  return toWsrv(`https://image.tmdb.org/t/p/w342${path}`, 260, 60);
}

function toBackdrop(path?: string | null): string {
  if (!path) return "";
  return toWsrv(`https://image.tmdb.org/t/p/w780${path}`, 780, 60);
}

function toLogo(path?: string | null): string | undefined {
  if (!path) return undefined;
  return toWsrv(`https://image.tmdb.org/t/p/w342${path}`, 220, 65);
}

function mapFluxHref(rawHref?: string, fallbackTitle?: string, media?: string): string {
  if (!rawHref) {
    if (media === "tv") return "/movie-search?type=series";
    return fallbackTitle ? `/movie-search?q=${encodeURIComponent(fallbackTitle)}` : "/movie-search";
  }
  if (rawHref === "/movies") return "/movie-search?type=movie";
  if (rawHref === "/tv-shows") return "/movie-search?type=series";
  if (rawHref.startsWith("/category/movie/")) {
    const slug = rawHref.replace("/category/movie/", "");
    const genreName = slug.charAt(0).toUpperCase() + slug.slice(1);
    return `/movie-search?genre=${encodeURIComponent(genreName)}`;
  }
  if (rawHref.startsWith("/category/tv/")) {
    return "/movie-search?type=series";
  }
  if (rawHref.startsWith("/platforms/")) {
    return media === "tv" ? "/movie-search?type=series" : "/movie-search?type=movie";
  }
  return "/movie-search";
}

function mapMediaItem(item: any, defaultType: "movie" | "series") {
  const type: "movie" | "series" =
    item.media_type === "tv"
      ? "series"
      : item.media_type === "movie"
      ? "movie"
      : defaultType;
  const dateStr = item.release_date || item.first_air_date || "";
  const year = dateStr ? String(dateStr).split("-")[0] : "";
  return {
    id: String(item.id),
    title: item.title || item.name || item.original_title || item.original_name || "Untitled",
    year,
    poster: toPoster(item.poster_path),
    backdrop: toBackdrop(item.card_backdrop_path || item.backdrop_path),
    logo: toLogo(item.card_logo_path),
    type,
    rating:
      typeof item.vote_average === "number" && item.vote_average > 0
        ? item.vote_average.toFixed(1)
        : undefined,
  };
}

async function fetchTmdbFallback() {
  const fetchList = async (path: string) => {
    try {
      const r = await fetch(`${TMDB_BASE}${path}?api_key=${TMDB_API_KEY}&language=en-US`, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(4000),
      });
      if (!r.ok) return [];
      const d = await r.json();
      return Array.isArray(d?.results) ? d.results : [];
    } catch {
      return [];
    }
  };

  const [tvRaw, moviesRaw, topRaw] = await Promise.all([
    fetchList("/tv/popular"),
    fetchList("/movie/popular"),
    fetchList("/movie/top_rated"),
  ]);

  if (tvRaw.length === 0 && moviesRaw.length === 0) {
    return null;
  }

  return {
    source: "tmdb-fallback",
    trendingTV: tvRaw.slice(0, 16).map((x: any) => mapMediaItem(x, "series")),
    platformRows: [],
    catalogRows: [
      {
        id: "popular-movies",
        title: "Popular Movies",
        media: "movie" as const,
        viewMoreHref: "/movie-search?type=movie",
        items: moviesRaw.slice(0, 16).map((x: any) => mapMediaItem(x, "movie")),
      },
      {
        id: "top-rated-movies",
        title: "Top Rated Movies",
        media: "movie" as const,
        viewMoreHref: "/movie-search?type=movie",
        items: topRaw.slice(0, 16).map((x: any) => mapMediaItem(x, "movie")),
      },
    ],
    popularGenres: [],
  };
}

export async function GET() {
  try {
    const res = await fetch(BELOW_FOLD_URL, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; FluxPlays/1.0)",
        Accept: "application/json",
      },
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const data = await res.json();

      const trendingTV = Array.isArray(data?.trendingTV)
        ? data.trendingTV.map((x: any) => mapMediaItem(x, "series"))
        : [];

      const platformRows = Array.isArray(data?.platformRows)
        ? data.platformRows.map((row: any) => ({
            providerId: row.providerId,
            title: row.title,
            media: "movie" as const,
            items: Array.isArray(row.movies)
              ? row.movies.map((m: any) => mapMediaItem(m, "movie"))
              : [],
          }))
        : [];

      const catalogRows = Array.isArray(data?.catalogRows)
        ? data.catalogRows.map((row: any) => {
            const mediaType: "movie" | "series" = row.media === "tv" ? "series" : "movie";
            return {
              id: row.id,
              title: row.title,
              media: mediaType,
              badge: row.badge || undefined,
              viewMoreHref: mapFluxHref(row.viewMoreLink, row.title, row.media),
              items: Array.isArray(row.movies)
                ? row.movies.map((m: any) => mapMediaItem(m, mediaType))
                : [],
            };
          })
        : [];

      const popularGenres = Array.isArray(data?.popularGenres)
        ? data.popularGenres.slice(0, 16).map((g: any) => ({
            name: g.name,
            accent: g.accent || "#e63b2e",
            media: g.media === "tv" ? "series" : "movie",
            href: mapFluxHref(g.href, g.name, g.media),
            backdrop: toBackdrop(g.backdropPath),
          }))
        : [];

      return NextResponse.json(
        {
          fallback: false,
          source: "below-fold",
          trendingTV,
          platformRows,
          catalogRows,
          popularGenres,
        },
        {
          status: 200,
          headers: {
            "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
          },
        }
      );
    }
  } catch {
    // Fall through to TMDB/IMDb fallback
  }

  const tmdbFallback = await fetchTmdbFallback();
  if (tmdbFallback) {
    return NextResponse.json({ fallback: false, ...tmdbFallback }, { status: 200 });
  }

  return NextResponse.json({ fallback: true }, { status: 200 });
}
