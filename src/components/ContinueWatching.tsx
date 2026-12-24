"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Play, X, Clock, Film } from "lucide-react";
import { getWatchHistory, removeWatchHistory, WatchHistoryItem } from "@/lib/player/history";

export default function ContinueWatching() {
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [mounted, setMounted] = useState(false);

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

  return (
    <section className="w-full max-w-[1320px] mx-auto px-4 md:px-8 py-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[var(--accent)]" />
          <h2 className="font-[family-name:var(--font-sora)] font-bold text-lg md:text-xl text-[var(--text-primary)]">
            Continue Watching
          </h2>
        </div>
        <span className="text-xs text-[var(--text-muted)] font-mono">
          {history.length} title{history.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="flex gap-3.5 md:gap-4 overflow-x-auto scrollbar-hide pb-2 snap-x snap-mandatory">
        {history.slice(0, 8).map((item) => {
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
              className="group relative shrink-0 w-[160px] sm:w-[185px] md:w-[205px] snap-start flex flex-col rounded-xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent)]/60 transition-colors"
            >
              {/* 2:3 Poster so faces/posters are never awkwardly cropped */}
              <div className="relative aspect-[2/3] bg-[var(--bg-elevated)] overflow-hidden">
                {item.poster ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.poster}
                    alt={item.title}
                    width={205}
                    height={308}
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-white/5">
                    <Film className="w-8 h-8 text-white/20" />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />

                {/* Remove button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    removeWatchHistory(item.id, item.season, item.episode);
                  }}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 hover:bg-black text-white/80 hover:text-white backdrop-blur-md flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity z-10 cursor-pointer"
                  aria-label={`Remove ${item.title} from Continue Watching`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                {/* Hover Play Overlay (only on hover so artwork stays clean) */}
                <Link
                  href={playHref}
                  prefetch={false}
                  className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  <div className="w-11 h-11 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shadow-lg">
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
                      <span>{item.percent > 0 ? `${item.percent}%` : "Resume"}</span>
                    )}
                    <span className="text-[var(--accent)] font-semibold">Resume</span>
                  </div>
                  <div className="mt-2 h-1 w-full rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent)]"
                      style={{ width: `${Math.max(8, item.percent || 12)}%` }}
                    />
                  </div>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
