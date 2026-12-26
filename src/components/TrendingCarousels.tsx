"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Play, ChevronLeft, ChevronRight, Film, Shuffle,
  Bookmark, BookmarkCheck, RotateCcw, Star, Tv, ChevronDown
} from "lucide-react";
import { isFavorite, toggleFavorite } from "@/lib/player/favorites";
import ContinueWatching from "@/components/ContinueWatching";
import { ShareButton } from "@/components/ShareModal";

interface MediaCardItem {
  id: string;
  title: string;
  year: string;
  poster: string;
  backdrop?: string;
  logo?: string;
  type: "movie" | "series";
  rating?: string;
}

interface PlatformRow {
  providerId: number;
  title: string;
  media: "movie" | "series";
  items: MediaCardItem[];
}

interface CatalogRow {
  id: string;
  title: string;
  media: "movie" | "series";
  badge?: string;
  viewMoreHref: string;
  items: MediaCardItem[];
}

interface GenreCardItem {
  name: string;
  accent: string;
  media: "movie" | "series";
  href: string;
  backdrop: string;
}

const CURATED_FALLBACK_IDS = [
  { id: "tt1375666", type: "movie" as const },
  { id: "tt0903747", type: "series" as const },
  { id: "tt0816692", type: "movie" as const },
  { id: "tt4574334", type: "series" as const },
  { id: "tt15239678", type: "movie" as const },
  { id: "tt0944947", type: "series" as const },
];

const GENRES = [
  "All",
  "Action",
  "Sci-Fi",
  "Thriller",
  "Comedy",
  "Drama",
  "Horror",
  "Mystery",
  "Romance",
];

const INITIAL_CATALOG_COUNT = 6;

async function fetchImdbFallbackItem(
  imdbId: string,
  fallbackType: "movie" | "series",
  signal?: AbortSignal
): Promise<MediaCardItem | null> {
  try {
    const imdbRes = await fetch(
      `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(imdbId)}.json`,
      { signal }
    );
    if (imdbRes.ok) {
      const data = await imdbRes.json();
      const match = (data?.d || []).find((item: any) => item?.id === imdbId) || data?.d?.[0];
      if (match?.l) {
        return {
          id: imdbId,
          title: match.l,
          year: match.y ? String(match.y) : "",
          poster: match.i?.imageUrl || "",
          type: match.qid === "tvSeries" || match.qid === "tvMiniSeries" ? "series" : fallbackType,
        };
      }
    }
  } catch (err: any) {
    if (err?.name === "AbortError") throw err;
  }
  return null;
}

function PosterCard({ item }: { item: MediaCardItem }) {
  const [fav, setFav] = useState(false);

  useEffect(() => {
    setFav(isFavorite(item.id));
    const sync = () => setFav(isFavorite(item.id));
    window.addEventListener("instantstream_favorites_updated", sync);
    return () => window.removeEventListener("instantstream_favorites_updated", sync);
  }, [item.id]);

  const handleToggleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = toggleFavorite({
      id: item.id,
      title: item.title,
      poster: item.poster || undefined,
      type: item.type,
      year: item.year,
      rating: item.rating,
    });
    setFav(next);
  };

  return (
    <div className="group/card shrink-0 w-[146px] sm:w-[172px] md:w-[192px] snap-start flex flex-col">
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border)] group-hover/card:border-[var(--accent)]/70 transition-all duration-200">
        <Link
          href={`/imdb-movie-stream-player?id=${encodeURIComponent(item.id)}`}
          prefetch={false}
          className="block w-full h-full"
        >
          {item.poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.poster}
              alt={item.title}
              width={192}
              height={288}
              className="w-full h-full object-cover transition-transform duration-300 group-hover/card:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[var(--bg-elevated)]">
              <Film className="w-8 h-8 text-[var(--text-muted)]" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity duration-200">
            <div className="w-11 h-11 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shadow-lg">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
          </div>

          <div className="absolute bottom-0 inset-x-0 p-3">
            <h3 className="font-[family-name:var(--font-sora)] font-semibold text-xs md:text-sm text-white truncate">
              {item.title}
            </h3>
            <div className="flex items-center justify-between text-[11px] text-white/75 mt-0.5">
              <span>{item.year || (item.type === "series" ? "Series" : "Movie")}</span>
              {item.rating && (
                <span className="inline-flex items-center gap-0.5 text-[#f5c518] font-semibold">
                  <Star className="w-3 h-3 fill-current" />
                  {item.rating}
                </span>
              )}
            </div>
          </div>
        </Link>

        <ShareButton
          type="imdb"
          id={item.id}
          title={item.title}
          poster={item.poster || undefined}
          iconOnly
          size="sm"
          variant="glass"
          className="absolute top-2 left-2 z-10 opacity-90 sm:opacity-0 sm:group-hover/card:opacity-100 transition-opacity"
        />

        <button
          type="button"
          onClick={handleToggleFav}
          aria-label={fav ? `Remove ${item.title} from saved` : `Save ${item.title}`}
          aria-pressed={fav}
          className={`absolute top-2 right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer ${
            fav
              ? "bg-[var(--accent)] text-white opacity-100"
              : "bg-black/65 text-white/80 hover:text-white opacity-90 sm:opacity-0 sm:group-hover/card:opacity-100"
          }`}
        >
          {fav ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

function LandscapeCard({ item }: { item: MediaCardItem }) {
  const [fav, setFav] = useState(false);

  useEffect(() => {
    setFav(isFavorite(item.id));
    const sync = () => setFav(isFavorite(item.id));
    window.addEventListener("instantstream_favorites_updated", sync);
    return () => window.removeEventListener("instantstream_favorites_updated", sync);
  }, [item.id]);

  const handleToggleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = toggleFavorite({
      id: item.id,
      title: item.title,
      poster: item.poster || undefined,
      type: item.type,
      year: item.year,
      rating: item.rating,
    });
    setFav(next);
  };

  return (
    <div className="group/card shrink-0 w-[260px] sm:w-[300px] md:w-[320px] snap-start flex flex-col">
      <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border)] group-hover/card:border-[var(--accent)]/70 transition-all duration-200">
        <Link
          href={`/imdb-movie-stream-player?id=${encodeURIComponent(item.id)}`}
          prefetch={false}
          className="block w-full h-full"
        >
          {item.backdrop || item.poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.backdrop || item.poster}
              alt={item.title}
              width={320}
              height={180}
              className="w-full h-full object-cover transition-transform duration-300 group-hover/card:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[var(--bg-elevated)]">
              <Film className="w-8 h-8 text-[var(--text-muted)]" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

          {/* TMDB Logo Overlay or Clean Text Title */}
          <div className="absolute bottom-3 left-3.5 right-12 flex flex-col items-start">
            {item.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.logo}
                alt={item.title}
                className="max-h-10 max-w-[180px] object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] mb-1"
                loading="lazy"
              />
            ) : (
              <h3 className="font-[family-name:var(--font-sora)] font-bold text-sm text-white truncate w-full">
                {item.title}
              </h3>
            )}
            <div className="flex items-center gap-2 text-[11px] text-white/75">
              {item.year && <span>{item.year}</span>}
              {item.rating && (
                <span className="inline-flex items-center gap-0.5 text-[#f5c518] font-semibold">
                  <Star className="w-3 h-3 fill-current" />
                  {item.rating}
                </span>
              )}
            </div>
          </div>
        </Link>

        <ShareButton
          type="imdb"
          id={item.id}
          title={item.title}
          poster={item.poster || item.backdrop || undefined}
          iconOnly
          size="sm"
          variant="glass"
          className="absolute top-2.5 left-2.5 z-10 opacity-90 sm:opacity-0 sm:group-hover/card:opacity-100 transition-opacity"
        />

        <button
          type="button"
          onClick={handleToggleFav}
          aria-label={fav ? `Remove ${item.title} from saved` : `Save ${item.title}`}
          aria-pressed={fav}
          className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer ${
            fav
              ? "bg-[var(--accent)] text-white opacity-100"
              : "bg-black/65 text-white/80 hover:text-white opacity-90 sm:opacity-0 sm:group-hover/card:opacity-100"
          }`}
        >
          {fav ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

function HorizontalRow({
  title,
  icon,
  viewMoreHref,
  items,
  variant = "poster",
}: {
  title: string;
  icon?: React.ReactNode;
  viewMoreHref?: string;
  items: MediaCardItem[];
  variant?: "poster" | "landscape";
}) {
  const rowRef = useRef<HTMLDivElement>(null);

  if (!items || items.length === 0) return null;

  const scrollRow = (dir: "left" | "right") => {
    if (!rowRef.current) return;
    rowRef.current.scrollBy({ left: dir === "left" ? -560 : 560, behavior: "smooth" });
  };

  return (
    <div>
      <div className="px-4 md:px-8 mb-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          {icon}
          <h3 className="font-[family-name:var(--font-sora)] font-bold text-lg md:text-xl text-[var(--text-primary)] tracking-tight truncate">
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {viewMoreHref && (
            <Link
              href={viewMoreHref}
              prefetch={false}
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors mr-1"
            >
              View more →
            </Link>
          )}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollRow("left")}
              aria-label={`Scroll ${title} left`}
              className="w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent)]/60 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRow("right")}
              aria-label={`Scroll ${title} right`}
              className="w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent)]/60 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={rowRef}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            scrollRow("left");
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            scrollRow("right");
          }
        }}
        aria-label={`${title} collection`}
        className="flex gap-3.5 md:gap-4 overflow-x-auto scrollbar-hide px-4 md:px-8 pb-2 snap-x snap-mandatory focus:outline-none"
      >
        {items.map((item) =>
          variant === "landscape" ? (
            <LandscapeCard key={`${title}-${item.id}`} item={item} />
          ) : (
            <PosterCard key={`${title}-${item.id}`} item={item} />
          )
        )}
      </div>
    </div>
  );
}

export default function TrendingCarousels() {
  const router = useRouter();

  const [trendingTV, setTrendingTV] = useState<MediaCardItem[]>([]);
  const [platformRows, setPlatformRows] = useState<PlatformRow[]>([]);
  const [catalogRows, setCatalogRows] = useState<CatalogRow[]>([]);
  const [popularGenres, setPopularGenres] = useState<GenreCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllCatalogs, setShowAllCatalogs] = useState(false);

  const [mediaFilter, setMediaFilter] = useState<"all" | "movie" | "series">("all");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [genreItems, setGenreItems] = useState<MediaCardItem[]>([]);
  const [genreLoading, setGenreLoading] = useState(false);
  const [genreError, setGenreError] = useState(false);

  useEffect(() => {
    let active = true;
    const CACHE_KEY = "fluxplays_below_fold_v1";
    const CACHE_TTL_MS = 30 * 60 * 1000;

    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.ts && Date.now() - parsed.ts < CACHE_TTL_MS && parsed.data) {
          setTrendingTV(parsed.data.trendingTV || []);
          setPlatformRows(parsed.data.platformRows || []);
          setCatalogRows(parsed.data.catalogRows || []);
          setPopularGenres(parsed.data.popularGenres || []);
          setLoading(false);
          return () => {
            active = false;
          };
        }
      }
    } catch {}

    (async () => {
      try {
        const res = await fetch("/api/discovery");
        if (res.ok) {
          const data = await res.json();
          if (!data.fallback && active) {
            setTrendingTV(data.trendingTV || []);
            setPlatformRows(data.platformRows || []);
            setCatalogRows(data.catalogRows || []);
            setPopularGenres(data.popularGenres || []);
            setLoading(false);
            try {
              localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
            } catch {}
            return;
          }
        }
      } catch {}

      const fallbackRes = await Promise.all(
        CURATED_FALLBACK_IDS.map((x) => fetchImdbFallbackItem(x.id, x.type))
      );
      if (!active) return;
      const valid = fallbackRes.filter((x): x is MediaCardItem => x !== null);
      setCatalogRows([
        {
          id: "featured-picks",
          title: "Featured Picks",
          media: "movie",
          viewMoreHref: "/movie-search",
          items: valid,
        },
      ]);
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (selectedGenre === "All") {
      setGenreItems([]);
      setGenreLoading(false);
      setGenreError(false);
      return;
    }

    const controller = new AbortController();
    setGenreLoading(true);
    setGenreError(false);

    (async () => {
      try {
        const res = await fetch(`/api/imdb-scrape?genre=${encodeURIComponent(selectedGenre)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Genre fetch failed");
        const data = await res.json();
        const ids: string[] = Array.isArray(data?.ids) ? data.ids.slice(0, 14) : [];
        if (ids.length === 0) {
          setGenreItems([]);
          setGenreLoading(false);
          return;
        }
        const resolved = await Promise.all(
          ids.map((id) => fetchImdbFallbackItem(id, "movie", controller.signal))
        );
        if (!controller.signal.aborted) {
          setGenreItems(resolved.filter((x): x is MediaCardItem => x !== null));
          setGenreLoading(false);
        }
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          setGenreItems([]);
          setGenreError(true);
          setGenreLoading(false);
        }
      }
    })();

    return () => controller.abort();
  }, [selectedGenre]);

  const handleSurpriseMe = () => {
    const pool: MediaCardItem[] = [
      ...trendingTV,
      ...platformRows.flatMap((r) => r.items),
      ...catalogRows.flatMap((r) => r.items),
      ...genreItems,
    ];
    if (pool.length === 0) {
      const pick = CURATED_FALLBACK_IDS[Math.floor(Math.random() * CURATED_FALLBACK_IDS.length)];
      router.push(`/imdb-movie-stream-player?id=${encodeURIComponent(pick.id)}`);
      return;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    router.push(`/imdb-movie-stream-player?id=${encodeURIComponent(pick.id)}`);
  };

  const filteredCatalogRows = catalogRows.filter((row) =>
    mediaFilter === "all" ? true : row.media === mediaFilter
  );
  const visibleCatalogRows = showAllCatalogs
    ? filteredCatalogRows
    : filteredCatalogRows.slice(0, INITIAL_CATALOG_COUNT);
  const remainingCatalogCount = Math.max(0, filteredCatalogRows.length - INITIAL_CATALOG_COUNT);

  const showTrendingTV = (mediaFilter === "all" || mediaFilter === "series") && trendingTV.length > 0;
  const showPlatformRows = (mediaFilter === "all" || mediaFilter === "movie") && platformRows.length > 0;

  return (
    <section className="w-full max-w-[1320px] mx-auto pt-2 pb-10 space-y-10">
      {/* Unified Discovery Controls Header */}
      <div className="px-4 md:px-8 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-[family-name:var(--font-sora)] font-bold text-xl md:text-2xl text-[var(--text-primary)] tracking-tight">
              Movies &amp; Series
            </h2>

            <div
              role="group"
              aria-label="Filter by media type"
              className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)]"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "movie", label: "Movies" },
                  { id: "series", label: "Series" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={mediaFilter === tab.id}
                  onClick={() => setMediaFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    mediaFilter === tab.id
                      ? "bg-[var(--accent)] text-white"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSurpriseMe}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-primary)] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Surprise Me</span>
            </button>

            <Link
              href={
                mediaFilter === "series"
                  ? "/movie-search?type=series"
                  : mediaFilter === "movie"
                  ? "/movie-search?type=movie"
                  : "/movie-search"
              }
              prefetch={false}
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors px-2"
            >
              View all →
            </Link>
          </div>
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading && (
        <div className="flex gap-3.5 px-4 md:px-8 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="shrink-0 w-[146px] sm:w-[172px] md:w-[192px]">
              <div className="aspect-[2/3] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] animate-pulse" />
              <div className="h-3.5 w-3/4 bg-[var(--bg-surface)] rounded mt-2.5 animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {/* Platform Rows (16:9 Backdrop + TMDB Logo Cards) */}
      {!loading &&
        showPlatformRows &&
        platformRows.map((row, idx) => (
          <React.Fragment key={`platform-${row.providerId}`}>
            <HorizontalRow
              title={row.title}
              viewMoreHref={`/movie-search?q=${encodeURIComponent(row.title)}`}
              items={row.items}
              variant="landscape"
            />
            {idx === 0 && <ContinueWatching />}
          </React.Fragment>
        ))}

      {!loading && !showPlatformRows && <ContinueWatching />}

      {/* Trending TV */}
      {!loading && showTrendingTV && (
        <HorizontalRow
          title="Trending TV Shows"
          icon={<Tv className="w-4 h-4 text-[#f5c518]" />}
          viewMoreHref="/movie-search?type=series"
          items={trendingTV}
          variant="poster"
        />
      )}

      {/* Curated Catalog Rows (6 initially + Load More button) */}
      {!loading &&
        visibleCatalogRows.map((row) => (
          <HorizontalRow
            key={row.id}
            title={row.title}
            viewMoreHref={row.viewMoreHref}
            items={row.items}
            variant="poster"
          />
        ))}

      {!loading && remainingCatalogCount > 0 && !showAllCatalogs && (
        <div className="px-4 md:px-8 flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setShowAllCatalogs(true)}
            className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)]/60 text-xs sm:text-sm font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <span>Load More Collections ({remainingCatalogCount} more)</span>
            <ChevronDown className="w-4 h-4 text-[var(--accent)]" />
          </button>
        </div>
      )}
    </section>
  );
}
