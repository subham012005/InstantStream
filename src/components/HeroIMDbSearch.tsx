"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowRight, Sparkles, X, Film, Play, Loader2 } from "lucide-react";

interface LiveSearchItem {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}

export default function HeroIMDbSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [shake, setShake] = useState(false);
  const [focused, setFocused] = useState(false);
  const [results, setResults] = useState<LiveSearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setActiveIndex(-1);
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      setHasSearched(false);
      setSearchError(false);
      setDropdownOpen(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setSearchError(false);
      try {
        let data: any = null;
        let ok = false;

        try {
          const res = await fetch(`/api/tmdb-search?q=${encodeURIComponent(trimmed)}`, {
            signal: controller.signal,
          });
          if (res.ok) {
            data = await res.json();
            ok = data?.Response === "True" && Array.isArray(data.Search);
          }
        } catch (err: any) {
          if (err?.name === "AbortError") throw err;
        }

        if (!ok) {
          const fallbackRes = await fetch(`/api/imdb-search?q=${encodeURIComponent(trimmed)}`, {
            signal: controller.signal,
          });
          if (fallbackRes.ok) {
            data = await fallbackRes.json();
            ok = data?.Response === "True" && Array.isArray(data.Search);
          } else {
            setSearchError(true);
          }
        }

        setHasSearched(true);
        if (ok) {
          setResults(data.Search.slice(0, 6));
          setDropdownOpen(true);
        } else {
          setResults([]);
          setDropdownOpen(true);
        }
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          setResults([]);
          setSearchError(true);
          setHasSearched(true);
          setDropdownOpen(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSubmit = () => {
    const trimmed = query.trim();
    if (!trimmed) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      inputRef.current?.focus();
      return;
    }
    setDropdownOpen(false);
    router.push(`/movie-search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSelectResult = (imdbId: string) => {
    setDropdownOpen(false);
    router.push(`/imdb-movie-stream-player?id=${encodeURIComponent(imdbId)}&autoplay=1`);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (dropdownOpen && results.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % results.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
        return;
      }
      if (e.key === "Enter" && activeIndex >= 0 && results[activeIndex]) {
        e.preventDefault();
        handleSelectResult(results[activeIndex].imdbID);
        return;
      }
    }
    if (e.key === "Enter") handleSubmit();
    if (e.key === "Escape") {
      setDropdownOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center gap-4">
      {/* Label */}
      <p className="text-[14px] text-[var(--text-muted)] font-[family-name:var(--font-dm-sans)] flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[var(--accent)] animate-pulse" />
        Search and stream — no account needed
      </p>

      {/* Search bar */}
      <motion.div
        animate={shake ? { x: [-8, 8, -6, 6, -4, 4, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="relative w-full max-w-[700px] z-30"
      >
        <div
          className={`relative flex items-center rounded-[18px] border transition-all duration-300 overflow-hidden bg-[var(--bg-surface)] ${
            focused
              ? "border-[var(--accent)]/60 shadow-[0_0_0_4px_rgba(230,59,46,0.1),0_12px_40px_rgba(230,59,46,0.12)]"
              : "border-[var(--border)] shadow-[0_6px_30px_rgba(0,0,0,0.4)]"
          }`}
        >
          {/* Left icon */}
          <div className="pl-5 pr-3 flex items-center shrink-0">
            {loading ? (
              <Loader2 className="w-5.5 h-5.5 text-[var(--accent)] animate-spin" />
            ) : (
              <Search
                className={`w-5.5 h-5.5 transition-colors duration-200 ${
                  focused ? "text-[var(--accent)]" : "text-[var(--text-muted)]"
                }`}
              />
            )}
          </div>

          {/* Input */}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKey}
            onFocus={() => {
              setFocused(true);
              if (results.length > 0) setDropdownOpen(true);
            }}
            onBlur={() => setFocused(false)}
            placeholder="Search movies, TV shows by title or keyword..."
            className="flex-1 bg-transparent border-none outline-none shadow-none ring-0 py-[18px] font-[family-name:var(--font-dm-sans)] text-[17px] text-[var(--text-primary)] placeholder-[var(--text-muted)]/50 min-w-0"
            style={{ border: "none", background: "transparent", boxShadow: "none" }}
            aria-label="Search movies"
            id="hero-movie-search"
            autoComplete="off"
            spellCheck={false}
          />

          {/* Clear button */}
          <AnimatePresence>
            {query && (
              <motion.button
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.15 }}
                onClick={() => {
                  setQuery("");
                  setResults([]);
                  setDropdownOpen(false);
                  inputRef.current?.focus();
                }}
                className="p-2 mr-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors rounded-full hover:bg-[var(--bg-elevated)]"
                tabIndex={-1}
                aria-label="Clear"
              >
                <X className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Submit button */}
          <button
            onClick={handleSubmit}
            className="shrink-0 m-2 px-7 py-3.5 rounded-[12px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] active:scale-95 text-white font-[family-name:var(--font-sora)] font-bold text-[15px] transition-all duration-200 flex items-center gap-2 whitespace-nowrap cursor-pointer"
            aria-label="Search movies"
          >
            Search
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Live Search Autocomplete Dropdown */}
        <AnimatePresence>
          {dropdownOpen && (results.length > 0 || (hasSearched && !loading && query.trim().length >= 2)) && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 top-full mt-2 rounded-[16px] border border-[var(--border)] bg-[var(--bg-surface)]/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden z-50 text-left"
            >
              {results.length > 0 ? (
                <div className="divide-y divide-[var(--border-subtle)] max-h-[380px] overflow-y-auto">
                  {results.map((item, idx) => (
                    <button
                      key={item.imdbID}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectResult(item.imdbID)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`w-full flex items-center gap-3.5 px-4 py-2.5 transition-colors text-left group cursor-pointer ${
                        idx === activeIndex ? "bg-[var(--bg-elevated)]" : "hover:bg-[var(--bg-elevated)]"
                      }`}
                    >
                      <div className="w-10 h-14 rounded-md overflow-hidden bg-[var(--bg-elevated)] shrink-0 flex items-center justify-center border border-[var(--border-subtle)]">
                        {item.Poster && item.Poster !== "N/A" ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.Poster}
                            alt={item.Title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <Film className="w-4 h-4 text-[var(--text-muted)]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-[family-name:var(--font-sora)] font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent)] truncate">
                          {item.Title}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mt-0.5">
                          <span>{item.Year}</span>
                          <span>•</span>
                          <span className="uppercase tracking-wider text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border)]">
                            {item.Type === "series" ? "TV" : "Movie"}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 w-8 h-8 rounded-full bg-[var(--accent)]/10 group-hover:bg-[var(--accent)] text-[var(--accent)] group-hover:text-white flex items-center justify-center transition-colors">
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-3.5 text-sm text-[var(--text-muted)] text-center">
                  {searchError
                    ? "Live suggestions unavailable — press Enter to search"
                    : `No instant matches for "${query.trim()}"`}
                </div>
              )}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleSubmit}
                className="w-full py-2.5 px-4 text-xs font-semibold text-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-elevated)]/60 hover:bg-[var(--bg-elevated)] border-t border-[var(--border-subtle)] transition-colors cursor-pointer"
              >
                {results.length > 0 ? `View all results for "${query.trim()}" →` : `Search full catalog for "${query.trim()}" →`}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

    </div>
  );
}
