"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Play, Bookmark, BookmarkCheck, ChevronLeft, ChevronRight,
  Star, Info, X, Sparkles
} from "lucide-react";
import { isFavorite, toggleFavorite } from "@/lib/player/favorites";
import { ShareButton } from "@/components/ShareModal";

interface FeaturedTitle {
  id: string;
  title: string;
  year: string;
  type: "movie" | "series";
  rating?: string;
  overview?: string;
  poster: string;
  backdrop?: string;
  logo?: string;
  chromeTint?: string;
}

const CHROME_TINTS = [
  "#18161a",
  "#131922",
  "#1c1913",
  "#261f18",
  "#17141d",
];

const FEATURED_SEED: FeaturedTitle[] = [
  {
    id: "tt1375666",
    title: "Inception",
    year: "2010",
    type: "movie",
    rating: "8.8",
    overview: "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.",
    poster: "https://wsrv.nl/?url=https%3A%2F%2Fm.media-amazon.com%2Fimages%2FM%2FMV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw%40%40._V1_SX500.jpg&output=webp&q=65&w=500&n=-1",
    chromeTint: "#131922",
  },
  {
    id: "tt0816692",
    title: "Interstellar",
    year: "2014",
    type: "movie",
    rating: "8.7",
    overview: "When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot is tasked to pilot a spacecraft along with a team of researchers to find a new planet.",
    poster: "https://wsrv.nl/?url=https%3A%2F%2Fm.media-amazon.com%2Fimages%2FM%2FMV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc%40._V1_SX500.jpg&output=webp&q=65&w=500&n=-1",
    chromeTint: "#1b1712",
  },
  {
    id: "tt0903747",
    title: "Breaking Bad",
    year: "2008",
    type: "series",
    rating: "9.5",
    overview: "A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine with a former student.",
    poster: "https://wsrv.nl/?url=https%3A%2F%2Fm.media-amazon.com%2Fimages%2FM%2FMV5BMzU5ZGYzNmQtMTdhYy00OGRiLTg0NmQtYjVjNzliZTg1ZGE4XkEyXkFqcGc%40._V1_SX500.jpg&output=webp&q=65&w=500&n=-1",
    chromeTint: "#141b15",
  },
  {
    id: "tt15239678",
    title: "Dune: Part Two",
    year: "2024",
    type: "movie",
    rating: "8.5",
    overview: "Paul Atreides unites with the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
    poster: "https://wsrv.nl/?url=https%3A%2F%2Fm.media-amazon.com%2Fimages%2FM%2FMV5BNTc0YmQxMjEtODI5MC00NjFiLTlkMWUtOGQ5NjFmYWUyZGZhXkEyXkFqcGc%40._V1_SX500.jpg&output=webp&q=65&w=500&n=-1",
    chromeTint: "#261f18",
  },
];

const FEATURED_SERIES_SEED: FeaturedTitle[] = [
  {
    id: "tt0903747",
    title: "Breaking Bad",
    year: "2008",
    type: "series",
    rating: "9.5",
    overview: "A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine with a former student.",
    poster: "https://wsrv.nl/?url=https%3A%2F%2Fm.media-amazon.com%2Fimages%2FM%2FMV5BMzU5ZGYzNmQtMTdhYy00OGRiLTg0NmQtYjVjNzliZTg1ZGE4XkEyXkFqcGc%40._V1_SX500.jpg&output=webp&q=65&w=500&n=-1",
    chromeTint: "#141b15",
  },
  {
    id: "tt4574334",
    title: "Stranger Things",
    year: "2016",
    type: "series",
    rating: "8.7",
    overview: "In 1980s Indiana, a group of young friends witness supernatural forces and secret government exploits.",
    poster: "https://wsrv.nl/?url=https%3A%2F%2Fm.media-amazon.com%2Fimages%2FM%2FMV5BMjE2N2MyMzEtNmU5NS00OTI0LTlkNTMtMWM1YWYyNmU4NmY0XkEyXkFqcGc%40._V1_SX500.jpg&output=webp&q=65&w=500&n=-1",
    chromeTint: "#1d1316",
  },
  {
    id: "tt0944947",
    title: "Game of Thrones",
    year: "2011",
    type: "series",
    rating: "9.2",
    overview: "Nine noble families fight for control over the lands of Westeros, while an ancient enemy returns after being dormant for millennia.",
    poster: "https://wsrv.nl/?url=https%3A%2F%2Fm.media-amazon.com%2Fimages%2FM%2FMV5BMTNhMDJmNmYtNDQ5OS00ODdlLWE0ZDAtZTgyYTIwNDY3OTU3XkEyXkFqcGc%40._V1_SX500.jpg&output=webp&q=65&w=500&n=-1",
    chromeTint: "#18181b",
  },
];

export default function FeaturedHero({ mode = "all" }: { mode?: "all" | "movie" | "series" }) {
  const initialSeed = mode === "series" ? FEATURED_SERIES_SEED : FEATURED_SEED;
  const [items, setItems] = useState<FeaturedTitle[]>(initialSeed);
  const [activeIdx, setActiveIdx] = useState(0);
  const [saved, setSaved] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  const current = items[activeIdx] || initialSeed[0];

  useEffect(() => {
    setSaved(isFavorite(current.id));
    const sync = () => setSaved(isFavorite(current.id));
    window.addEventListener("instantstream_favorites_updated", sync);
    return () => window.removeEventListener("instantstream_favorites_updated", sync);
  }, [current.id]);

  // Dynamic ambient chrome tinting in Dark mode
  useEffect(() => {
    const applyTint = () => {
      const theme = document.documentElement.getAttribute("data-theme");
      if (theme === "light") {
        document.documentElement.style.removeProperty("--home-hero-chrome-bg");
      } else {
        const tint = current.chromeTint || CHROME_TINTS[activeIdx % CHROME_TINTS.length];
        document.documentElement.style.setProperty("--home-hero-chrome-bg", tint);
      }
    };
    applyTint();

    const observer = new MutationObserver(applyTint);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--home-hero-chrome-bg");
    };
  }, [activeIdx, current.chromeTint]);

  useEffect(() => {
    if (!infoOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInfoOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [infoOpen]);

  useEffect(() => {
    let active = true;
    setActiveIdx(0);
    setItems(mode === "series" ? FEATURED_SERIES_SEED : FEATURED_SEED);
    const CACHE_KEY = `fluxplays_hero_discovery_v1_${mode}`;
    const CACHE_TTL_MS = 30 * 60 * 1000;

    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.ts && Date.now() - parsed.ts < CACHE_TTL_MS && Array.isArray(parsed.items) && parsed.items.length > 0) {
          setItems(parsed.items);
          return;
        }
      }
    } catch {}

    (async () => {
      try {
        const res = await fetch("/api/discovery");
        if (!res.ok) return;
        const data = await res.json();
        if (data?.fallback) return;

        const platformItems: FeaturedTitle[] = (data?.platformRows || [])
          .flatMap((r: any) => r.items || [])
          .filter((x: any) => x?.backdrop);
        const movieCatalogItems: FeaturedTitle[] = (data?.catalogRows || [])
          .filter((r: any) => r.media === "movie")
          .flatMap((r: any) => r.items || [])
          .filter((x: any) => x?.backdrop);
        const tvItems: FeaturedTitle[] = [
          ...(data?.trendingTV || []),
          ...((data?.catalogRows || []).filter((r: any) => r.media === "series").flatMap((r: any) => r.items || [])),
        ].filter((x: any) => x?.backdrop);

        const combined = (
          mode === "series"
            ? tvItems
            : mode === "movie"
            ? [...platformItems, ...movieCatalogItems]
            : [...platformItems.slice(0, 3), ...tvItems.slice(0, 2)]
        )
          .filter((item, idx, arr) => idx === arr.findIndex((x) => x.id === item.id))
          .slice(0, 5);

        if (active && combined.length > 0) {
          setItems(combined);
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), items: combined }));
          } catch {}
        }
      } catch {}
    })();

    return () => {
      active = false;
    };
  }, [mode]);

  const handleToggleSave = () => {
    const next = toggleFavorite({
      id: current.id,
      title: current.title,
      poster: current.poster,
      type: current.type,
      year: current.year,
      rating: current.rating,
    });
    setSaved(next);
  };

  const prevSlide = () => setActiveIdx((i) => (i - 1 + items.length) % items.length);
  const nextSlide = () => setActiveIdx((i) => (i + 1) % items.length);

  const heroArt = current.backdrop || current.poster;

  return (
    <>
      <section className="relative w-full min-h-[82vh] lg:min-h-[88vh] flex items-end overflow-hidden bg-[#09090b]">
        {/* Full-Bleed Backdrop Artwork */}
        {heroArt && (
          <div key={current.id} className="absolute inset-0 z-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroArt}
              alt=""
              width={780}
              height={439}
              fetchPriority="high"
              className="w-full h-full object-cover object-center brightness-110 contrast-[1.04] saturate-[1.08]"
            />
            {/* Light Edge Vignettes (keeps dynamic-island navbar & text legible while keeping artwork bright) */}
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent" />
            <div className="absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-black/65 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[var(--bg-base)] via-black/20 to-transparent" />
          </div>
        )}

        {/* Bottom Content Bar */}
        <div className="relative z-10 w-full px-4 sm:px-8 lg:px-14 pt-28 pb-8 sm:pb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
            {/* Left: Title, 1-line Metadata, CTAs */}
            <div className="max-w-xl flex flex-col items-start text-left">
              {current.logo ? (
                <div className="mb-3">
                  <h1 className="sr-only">{current.title}</h1>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.logo}
                    alt={current.title}
                    width={240}
                    height={96}
                    className="max-h-14 sm:max-h-20 lg:max-h-24 w-auto h-auto object-contain drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)]"
                  />
                </div>
              ) : (
                <h1 className="font-[family-name:var(--font-sora)] font-bold text-3xl sm:text-5xl lg:text-[54px] text-white tracking-tight leading-[1.06] mb-2.5 drop-shadow-lg">
                  {current.title}
                </h1>
              )}

              {/* Clean 1-line dot-separated metadata */}
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-white/90 mb-5">
                {current.rating && (
                  <span className="inline-flex items-center gap-1 text-white font-semibold">
                    <Star className="w-3.5 h-3.5 text-[#f5c518] fill-current" />
                    {current.rating}
                  </span>
                )}
                {current.rating && <span className="text-white/40">•</span>}
                <span>{current.type === "series" ? "TV Show" : "Movie"}</span>
                {current.year && (
                  <>
                    <span className="text-white/40">•</span>
                    <span>{current.year}</span>
                  </>
                )}
              </div>

              {/* Action Pills */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Link
                  href={`/imdb-movie-stream-player?id=${encodeURIComponent(current.id)}&autoplay=1`}
                  prefetch={false}
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-white/90 text-black rounded-full px-6 sm:px-8 py-3 min-h-[46px] text-sm sm:text-base font-extrabold shadow-[0_10px_30px_-10px_rgba(255,255,255,0.45)] hover:shadow-[0_14px_34px_-10px_rgba(255,255,255,0.55)] fx-press fx-hover-lift"
                >
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                  <span>Play</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setInfoOpen(true)}
                  className="inline-flex items-center justify-center gap-2 bg-[rgba(60,60,60,0.6)] hover:bg-[rgba(90,90,90,0.75)] backdrop-blur-md border border-white/15 hover:border-white/30 text-white rounded-full px-5 sm:px-7 py-3 min-h-[46px] text-sm sm:text-base font-bold cursor-pointer fx-press fx-hover-lift"
                >
                  <Info className="w-4 h-4" />
                  <span>More Info</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleSave}
                  aria-pressed={saved}
                  aria-label={saved ? `Remove ${current.title} from saved` : `Save ${current.title}`}
                  className={`w-[46px] h-[46px] rounded-full backdrop-blur-md border flex items-center justify-center cursor-pointer fx-press ${
                    saved
                      ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                      : "bg-black/45 hover:bg-black/70 border-white/20 text-white"
                  }`}
                >
                  {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Right: Slide Controls + Editorial Badges */}
            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3">
              {/* Top 10 & Quality Badges */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/65 backdrop-blur-md border border-white/10 text-xs font-semibold text-white whitespace-nowrap">
                  <span className="px-1.5 py-0.5 rounded bg-[#c92a1e] text-white text-[10px] font-black leading-none tracking-tight">
                    TOP 10
                  </span>
                  <span>#{activeIdx + 1} Featured</span>
                </div>
                <span className="px-2 py-1 rounded-md bg-black/65 backdrop-blur-md border border-white/15 text-[11px] font-bold text-white/90">
                  HD
                </span>
              </div>

              {/* Minimal Slide Selector */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous featured title"
                  className="w-10 h-10 rounded-full bg-black/55 border border-white/15 hover:border-white/40 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer fx-press"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center" role="tablist" aria-label="Select featured title">
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIdx}
                      aria-label={item.title}
                      onClick={() => setActiveIdx(idx)}
                      className="min-w-[28px] min-h-[28px] flex items-center justify-center cursor-pointer"
                    >
                      <span
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === activeIdx
                            ? "w-6 bg-white"
                            : "w-1.5 bg-white/45 hover:bg-white/75"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next featured title"
                  className="w-10 h-10 rounded-full bg-black/55 border border-white/15 hover:border-white/40 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer fx-press"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
      </section>

      {/* Quick-Info Modal ("More Info") */}
      {infoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Details for ${current.title}`}
          className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setInfoOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border)] shadow-2xl"
          >
            {/* Modal Backdrop Banner */}
            <div className="relative h-52 sm:h-64 bg-black">
              {heroArt && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={heroArt} alt={current.title} className="w-full h-full object-cover opacity-80" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-surface)] via-black/30 to-transparent" />
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                aria-label="Close details"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer fx-press"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 -mt-8 relative z-10">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)] mb-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] font-semibold">
                  <Sparkles className="w-3 h-3" />
                  {current.type === "series" ? "TV Series" : "Movie"}
                </span>
                {current.year && <span>{current.year}</span>}
                {current.rating && (
                  <span className="inline-flex items-center gap-1 text-[#f5c518] font-semibold">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {current.rating}
                  </span>
                )}
              </div>

              <h2 className="font-[family-name:var(--font-sora)] font-bold text-2xl sm:text-3xl text-[var(--text-primary)] mb-3">
                {current.title}
              </h2>

              <p className="font-[family-name:var(--font-dm-sans)] text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
                {current.overview || "Stream this title instantly in your browser with zero ads or signups."}
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/imdb-movie-stream-player?id=${encodeURIComponent(current.id)}&autoplay=1`}
                  prefetch={false}
                  className="inline-flex items-center justify-center gap-2 bg-[var(--text-primary)] text-[var(--bg-base)] hover:opacity-90 rounded-full px-6 py-2.5 min-h-[44px] text-sm font-bold fx-press"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Watch Now</span>
                </Link>

                <button
                  type="button"
                  onClick={handleToggleSave}
                  className="inline-flex items-center justify-center gap-2 bg-[var(--bg-elevated)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-primary)] rounded-full px-5 py-2.5 min-h-[44px] text-sm font-semibold cursor-pointer fx-press"
                >
                  {saved ? <BookmarkCheck className="w-4 h-4 text-[var(--accent)]" /> : <Bookmark className="w-4 h-4" />}
                  <span>{saved ? "Saved" : "Save to List"}</span>
                </button>

                <ShareButton
                  type="imdb"
                  id={current.id}
                  title={current.title}
                  poster={current.poster}
                  size="md"
                  variant="outline"
                  className="!rounded-full"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
