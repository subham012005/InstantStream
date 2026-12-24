"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Bookmark, X, Play, Trash2, Film, Star } from "lucide-react";
import { getFavorites, removeFavorite, FavoriteItem } from "@/lib/player/favorites";

export default function FavoritesModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const load = () => {
    setFavorites(getFavorites());
  };

  useEffect(() => {
    load();
    const handleUpdate = () => load();
    window.addEventListener("instantstream_favorites_updated", handleUpdate);
    return () => window.removeEventListener("instantstream_favorites_updated", handleUpdate);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    setTimeout(() => closeBtnRef.current?.focus(), 30);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      prevFocus?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Favorites"
      onClick={onClose}
      className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
    >
      <div
        className="relative w-full max-w-2xl bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--bg-elevated)]/50">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#f5c518]" />
            <h2 className="font-[family-name:var(--font-sora)] font-bold text-lg text-[var(--text-primary)]">
              Saved Titles
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-[var(--text-secondary)] font-mono">
              {favorites.length}
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close saved titles"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-white/10 text-[var(--text-muted)] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {favorites.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center justify-center gap-3">
              <div className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/30 mb-1">
                <Bookmark className="w-6 h-6" />
              </div>
              <p className="font-bold text-[var(--text-primary)] text-base">No saved titles yet</p>
              <p className="text-xs text-[var(--text-secondary)] max-w-sm">
                Save movies and series while browsing to access them anytime here — no account required.
              </p>
              <Link
                href="/movie-search"
                onClick={onClose}
                className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold transition-colors"
              >
                Browse Movies &amp; Series
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {favorites.map((fav) => {
                const playHref = `/imdb-movie-stream-player?id=${encodeURIComponent(fav.id)}`;

                return (
                  <div
                    key={fav.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all group"
                  >
                    <div className="relative w-14 h-20 rounded-lg overflow-hidden shrink-0 bg-black/40">
                      {fav.poster ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={fav.poster}
                          alt={fav.title}
                          width={56}
                          height={80}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/20">
                          <Film className="w-6 h-6" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <Link
                        href={playHref}
                        onClick={onClose}
                        className="font-[family-name:var(--font-sora)] font-bold text-sm text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors truncate block"
                      >
                        {fav.title}
                      </Link>

                      <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mt-1">
                        {fav.year && <span>{fav.year}</span>}
                        {fav.rating && (
                          <span className="flex items-center gap-1 text-[#f5c518]">
                            <Star className="w-3 h-3 fill-current" />
                            {fav.rating}
                          </span>
                        )}
                        <span className="capitalize">{fav.type || "Movie"}</span>
                      </div>

                      <div className="flex items-center gap-2 mt-2">
                        <Link
                          href={playHref}
                          onClick={onClose}
                          className="inline-flex items-center gap-1 text-xs font-bold text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3 py-1.5 rounded-md transition-colors"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Watch</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFavorite(fav.id)}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-[var(--text-muted)] hover:text-red-400 transition-colors cursor-pointer"
                          aria-label={`Remove ${fav.title} from saved`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
