"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Play, X, Clock, Film, ChevronDown } from "lucide-react";
import { getWatchHistory, removeWatchHistory, WatchHistoryItem } from "@/lib/player/history";

type MediaFilter = "all" | "movie" | "series";

export default function ContinueWatching() {
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState<MediaFilter>("all");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const loadHistory = () => {
    setHistory(getWatchHistory());
  };

  useEffect(() => {
    setMounted(true);
    loadHistory();

    const handleUpdate = () => loadHistory();
    window.addEventListener("instantstream_history_updated", handleUpdate);
    return () => window.removeEventListener("instantstream_history_updated", handleUpdate);
  }, []);

  if (!mounted || history.length === 0) return null;

  const filtered = history.filter((item) => {
    if (filter === "all") return true;
    if (filter === "series") return item.type === "series" || Boolean(item.season || item.episode);
    return item.type !== "series" && !item.season && !item.episode;
  });

  const filterLabel = filter === "all" ? "All" : filter === "movie" ? "Movies" : "TV Shows";

  return (
    <section className="w-full px-4 sm:px-8 lg:px-14 py-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="font-[family-name:var(--font-sora)] font-bold text-lg sm:text-xl text-[var(--text-primary)]">
            Continue Watching
          </h2>

          {/* Inline Type Filter Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-expanded={dropdownOpen}
              className="inline-flex items-center gap-1 text-sm sm:text-base font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <span>{filterLabel}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 top-full mt-1.5 z-30 min-w-[130px] rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] shadow-xl p-1">
                {(["all", "movie", "series"] as MediaFilter[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setFilter(opt);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      filter === opt
                        ? "bg-[var(--text-primary)] text-[var(--bg-base)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                    }`}
                  >
                    {opt === "all" ? "All" : opt === "movie" ? "Movies" : "TV Shows"}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] font-mono">
          <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
          {filtered.length} title{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)] py-4">
          No {filter === "movie" ? "movies" : "TV shows"} in Continue Watching yet.
        </p>
      ) : (
        <div className="flex gap-3.5 md:gap-4 overflow-x-auto scrollbar-hide pb-2 snap-x snap-mandatory">
          {filtered.slice(0, 8).map((item) => {
            const isUrl = item.id.startsWith("http");
            const episodeParams =
              item.season && item.episode
                ? `&s=${item.season}&e=${item.episode}`
                : "";
            const playHref = isUrl
              ? `/play-direct-video-links`
              : `/imdb-movie-stream-player?id=${encodeURIComponent(item.id)}${episodeParams}&autoplay=1`;

            return (
              <div
                key={`${item.id}-${item.season || 0}-${item.episode || 0}`}
                className="group relative shrink-0 w-[240px] sm:w-[285px] md:w-[330px] snap-start flex flex-col rounded-[14px] overflow-hidden bg-[var(--bg-surface)] border border-[var(--border)] hover:border-white/30 transition-all duration-300 fx-press"
              >
                {/* 16:9 Landscape Thumbnail */}
                <div className="relative aspect-video bg-[var(--bg-elevated)] overflow-hidden">
                  {item.poster ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.poster}
                      alt={item.title}
                      width={330}
                      height={186}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-white/5">
                      <Film className="w-8 h-8 text-white/20" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />

                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeWatchHistory(item.id, item.season, item.episode);
                    }}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 hover:bg-black text-white/80 hover:text-white backdrop-blur-md flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 z-10 cursor-pointer"
                    aria-label={`Remove ${item.title} from Continue Watching`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  {/* Hover Play Overlay */}
                  <Link
                    href={playHref}
                    prefetch={false}
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  >
                    <div className="w-11 h-11 rounded-full bg-white text-black flex items-center justify-center shadow-lg">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </Link>

                  {/* Title & Progress inside bottom */}
                  <Link href={playHref} prefetch={false} className="absolute bottom-0 inset-x-0 p-3 block">
                    <h3 className="font-[family-name:var(--font-sora)] font-semibold text-xs sm:text-sm text-white truncate">
                      {item.title}
                    </h3>
                    <div className="flex items-center justify-between text-[11px] text-white/75 mt-0.5">
                      {item.season && item.episode ? (
                        <span>
                          S{item.season} · E{item.episode}
                        </span>
                      ) : (
                        <span>{item.percent > 0 ? `${item.percent}% watched` : "Resume"}</span>
                      )}
                      <span className="text-white font-semibold">Resume</span>
                    </div>
                    <div className="mt-2 h-1 w-full rounded-full bg-white/20 overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent)] rounded-full"
                        style={{ width: `${Math.max(8, item.percent || 12)}%` }}
                      />
                    </div>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
