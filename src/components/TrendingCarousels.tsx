"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Play, ChevronLeft, ChevronRight, Flame, Tv, Film } from "lucide-react";

interface CarouselItem {
  id: string;
  title: string;
  year: string;
  poster: string;
  type: "movie" | "series";
  rating?: string;
}

const CURATED_MOVIES = [
  "tt1375666", // Inception
  "tt0816692", // Interstellar
  "tt15239678", // Dune: Part Two
  "tt15398776", // Oppenheimer
  "tt0468569", // The Dark Knight
  "tt6263850", // Deadpool & Wolverine
  "tt9362722", // Spider-Man: Across the Spider-Verse
  "tt4154796", // Avengers: Endgame
];

const CURATED_SERIES = [
  "tt0903747", // Breaking Bad
  "tt4574334", // Stranger Things
  "tt0944947", // Game of Thrones
  "tt1190634", // The Boys
  "tt11198330", // House of the Dragon
  "tt3581920", // The Last of Us
  "tt5753856", // Dark
  "tt13443470", // Wednesday
];

async function fetchCarouselItem(imdbId: string, fallbackType: "movie" | "series"): Promise<CarouselItem | null> {
  try {
    const fetchOmdb = fetch(`/api/omdb?id=${encodeURIComponent(imdbId)}`)
      .then((r) => {
        if (!r.ok) throw new Error("OMDB failed");
        return r.json();
      })
      .then((d) => {
        if (d.Response === "False") throw new Error("Not found");
        return {
          id: d.imdbID || imdbId,
          title: d.Title,
          year: d.Year || "",
          poster: d.Poster && d.Poster !== "N/A" ? d.Poster : "",
          type: (d.Type === "series" ? "series" : "movie") as "movie" | "series",
          rating: d.imdbRating && d.imdbRating !== "N/A" ? d.imdbRating : undefined,
        };
      });

    const fetchTmdb = fetch(`/api/tmdb-proxy?path=/find/${encodeURIComponent(imdbId)}&external_source=imdb_id`)
      .then((r) => {
        if (!r.ok) throw new Error("TMDB failed");
        return r.json();
      })
      .then((d) => {
        const item = d.movie_results?.[0] || d.tv_results?.[0];
        if (!item) throw new Error("Not found");
        const isTv = Boolean(d.tv_results?.length);
        const imgPath = item.backdrop_path || item.poster_path;
        return {
          id: imdbId,
          title: item.title || item.name,
          year: (item.release_date || item.first_air_date || "").split("-")[0] || "",
          poster: imgPath ? `https://image.tmdb.org/t/p/w500${imgPath}` : "",
          type: (isTv ? "series" : fallbackType) as "movie" | "series",
          rating: item.vote_average ? Number(item.vote_average).toFixed(1) : undefined,
        };
      });

    return await Promise.any([fetchOmdb, fetchTmdb]);
  } catch {
    return null;
  }
}

function CarouselRow({
  title,
  icon,
  items,
  loading,
  badgeLabel,
}: {
  title: string;
  icon: React.ReactNode;
  items: CarouselItem[];
  loading: boolean;
  badgeLabel: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const offset = dir === "left" ? -520 : 520;
    scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <div className="relative group/row mb-12">
      <div className="flex items-center justify-between mb-4 px-4 md:px-8">
        <div className="flex items-center gap-2.5">
          {icon}
          <h2 className="font-[family-name:var(--font-sora)] font-bold text-xl md:text-2xl text-[var(--text-primary)] tracking-tight">
            {title}
          </h2>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label={`Scroll ${title} left`}
            className="w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent)]/60 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label={`Scroll ${title} right`}
            className="w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent)]/60 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3.5 md:gap-4 overflow-x-auto scrollbar-hide px-4 md:px-8 pb-3 snap-x snap-mandatory"
      >
        {loading
          ? Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="shrink-0 w-[145px] sm:w-[175px] md:w-[205px] snap-start"
              >
                <div className="aspect-[2/3] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] animate-pulse" />
                <div className="h-3.5 w-3/4 bg-[var(--bg-surface)] rounded mt-2.5 animate-pulse" />
              </div>
            ))
          : items.map((item, idx) => (
              <Link
                key={item.id}
                href={`/imdb-movie-stream-player?id=${encodeURIComponent(item.id)}&autoplay=1`}
                className="group/card shrink-0 w-[145px] sm:w-[175px] md:w-[205px] snap-start flex flex-col"
              >
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border)] group-hover/card:border-[var(--accent)]/70 transition-all duration-300 group-hover/card:-translate-y-1.5 group-hover/card:shadow-[0_14px_34px_rgba(230,59,46,0.22)]">
                  {item.poster ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[var(--bg-elevated)]">
                      <Film className="w-8 h-8 text-[var(--text-muted)]" />
                    </div>
                  )}

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover/card:opacity-95 transition-opacity" />

                  {/* Top rank & rating */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-bold uppercase tracking-wider text-white">
                      #{idx + 1} {badgeLabel}
                    </span>
                    {item.rating && (
                      <span className="px-1.5 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-bold text-[#f5c518]">
                        ★ {item.rating}
                      </span>
                    )}
                  </div>

                  {/* Hover Play Circle */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity duration-200">
                    <div className="w-12 h-12 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shadow-[0_0_25px_rgba(230,59,46,0.7)] scale-90 group-hover/card:scale-100 transition-transform">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </div>

                  {/* Bottom Title inside poster */}
                  <div className="absolute bottom-0 inset-x-0 p-3">
                    <h3 className="font-[family-name:var(--font-sora)] font-bold text-xs md:text-sm text-white truncate group-hover/card:text-[var(--accent)] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-white/60 mt-0.5">
                      {item.year || (item.type === "series" ? "Series" : "Movie")}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
      </div>
    </div>
  );
}

export default function TrendingCarousels() {
  const [movies, setMovies] = useState<CarouselItem[]>([]);
  const [series, setSeries] = useState<CarouselItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      Promise.all(CURATED_MOVIES.map((id) => fetchCarouselItem(id, "movie"))),
      Promise.all(CURATED_SERIES.map((id) => fetchCarouselItem(id, "series"))),
    ]).then(([movieRes, seriesRes]) => {
      if (!active) return;
      setMovies(movieRes.filter((x): x is CarouselItem => x !== null));
      setSeries(seriesRes.filter((x): x is CarouselItem => x !== null));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!loading && movies.length === 0 && series.length === 0) {
    return null;
  }

  return (
    <section className="w-full max-w-[1280px] mx-auto pt-4 pb-6">
      <CarouselRow
        title="Trending Movies"
        icon={<Flame className="w-5 h-5 text-[var(--accent)]" />}
        items={movies}
        loading={loading}
        badgeLabel="Movie"
      />
      <CarouselRow
        title="Popular TV Shows"
        icon={<Tv className="w-5 h-5 text-[#f5c518]" />}
        items={series}
        loading={loading}
        badgeLabel="TV"
      />
    </section>
  );
}
