"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Play, Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Star } from "lucide-react";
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
}

const FEATURED_SEED: FeaturedTitle[] = [
  {
    id: "tt1375666",
    title: "Inception",
    year: "2010",
    type: "movie",
    rating: "8.8",
    overview: "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.",
    poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX500.jpg",
  },
  {
    id: "tt0816692",
    title: "Interstellar",
    year: "2014",
    type: "movie",
    rating: "8.7",
    overview: "When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot is tasked to pilot a spacecraft along with a team of researchers to find a new planet.",
    poster: "https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_SX500.jpg",
  },
  {
    id: "tt0903747",
    title: "Breaking Bad",
    year: "2008",
    type: "series",
    rating: "9.5",
    overview: "A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine with a former student.",
    poster: "https://m.media-amazon.com/images/M/MV5BMzU5ZGYzNmQtMTdhYy00OGRiLTg0NmQtYjVjNzliZTg1ZGE4XkEyXkFqcGc@._V1_SX500.jpg",
  },
  {
    id: "tt15239678",
    title: "Dune: Part Two",
    year: "2024",
    type: "movie",
    rating: "8.5",
    overview: "Paul Atreides unites with the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
    poster: "https://m.media-amazon.com/images/M/MV5BNTc0YmQxMjEtODI5MC00NjFiLTlkMWUtOGQ5NjFmYWUyZGZhXkEyXkFqcGc@._V1_SX500.jpg",
  },
];

export default function FeaturedHero() {
  const [items, setItems] = useState<FeaturedTitle[]>(FEATURED_SEED);
  const [activeIdx, setActiveIdx] = useState(0);
  const [saved, setSaved] = useState(false);

  const current = items[activeIdx] || FEATURED_SEED[0];

  useEffect(() => {
    setSaved(isFavorite(current.id));
    const sync = () => setSaved(isFavorite(current.id));
    window.addEventListener("instantstream_favorites_updated", sync);
    return () => window.removeEventListener("instantstream_favorites_updated", sync);
  }, [current.id]);

  useEffect(() => {
    let active = true;
    const CACHE_KEY = "fluxplays_hero_discovery_v1";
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
          .filter((x: any) => x?.backdrop)
          .slice(0, 3);
        const tvItems: FeaturedTitle[] = (data?.trendingTV || [])
          .filter((x: any) => x?.backdrop)
          .slice(0, 2);

        const combined = [...platformItems, ...tvItems].slice(0, 5);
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
  }, []);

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
    <section className="relative w-full min-h-[64vh] sm:min-h-[74vh] flex items-end overflow-hidden bg-[var(--bg-base)]">
      {/* Full-bleed Widescreen Backdrop */}
      {heroArt && (
        <div className="absolute inset-0 z-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroArt}
            alt=""
            fetchPriority="high"
            className="w-full h-full object-cover object-center opacity-70 transition-opacity duration-500"
          />
          {/* Left & Bottom Cinematic Vignettes fading seamlessly into --bg-base */}
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-base)] via-[var(--bg-base)]/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-base)] via-[var(--bg-base)]/25 to-[var(--bg-base)]/50" />
        </div>
      )}

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 md:px-8 pt-28 pb-10 sm:pb-14">
        <div className="max-w-2xl flex flex-col items-start text-left">
          <div className="flex flex-wrap items-center gap-2 mb-3 text-xs font-medium">
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent)]/20 border border-[var(--accent)]/40 text-[var(--accent)] font-semibold uppercase tracking-wider text-[11px]">
              Featured {current.type === "series" ? "Series" : "Movie"}
            </span>
            {current.year && (
              <span className="px-2 py-0.5 rounded bg-black/60 border border-white/10 text-white/85">
                {current.year}
              </span>
            )}
            {current.rating && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/60 border border-white/10 text-[#f5c518] font-semibold">
                <Star className="w-3 h-3 fill-current" />
                {current.rating}
              </span>
            )}
          </div>

          {current.logo ? (
            <div className="mb-4">
              <h1 className="sr-only">{current.title}</h1>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.logo}
                alt={current.title}
                className="max-h-16 sm:max-h-24 md:max-h-28 w-auto object-contain drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)]"
              />
            </div>
          ) : (
            <h1 className="font-[family-name:var(--font-sora)] font-bold text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.08] mb-3 drop-shadow-lg">
              {current.title}
            </h1>
          )}

          {current.overview && (
            <p className="font-[family-name:var(--font-dm-sans)] text-sm sm:text-base text-white/85 leading-relaxed max-w-xl mb-6 line-clamp-2 sm:line-clamp-3">
              {current.overview}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/imdb-movie-stream-player?id=${encodeURIComponent(current.id)}`}
              prefetch={false}
              className="inline-flex items-center justify-center gap-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-xl px-7 py-3.5 min-h-[48px] text-sm sm:text-base font-bold transition-colors shadow-lg shadow-[var(--accent)]/30"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Watch Now</span>
            </Link>

            <button
              type="button"
              onClick={handleToggleSave}
              aria-pressed={saved}
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white rounded-xl px-5 py-3.5 min-h-[48px] text-sm font-semibold transition-colors cursor-pointer"
            >
              {saved ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-[#f5c518]" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" />
                  <span>Save</span>
                </>
              )}
            </button>

            <ShareButton
              type="imdb"
              id={current.id}
              title={current.title}
              poster={current.poster}
              size="lg"
              variant="outline"
              className="!rounded-xl"
            />
          </div>

          {/* Minimal Manual Selector */}
          <div className="flex items-center gap-2.5 mt-7">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous featured title"
              className="w-9 h-9 rounded-full bg-black/60 border border-white/15 hover:border-[var(--accent)]/60 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next featured title"
              className="w-9 h-9 rounded-full bg-black/60 border border-white/15 hover:border-[var(--accent)]/60 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 ml-2" role="tablist" aria-label="Select featured title">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIdx}
                  aria-label={item.title}
                  onClick={() => setActiveIdx(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeIdx
                      ? "w-7 bg-[var(--accent)]"
                      : "w-2 bg-white/30 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
