"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlaySquare, Film, RefreshCw, Search, MonitorPlay, Cloud, Send, Type, Menu, X,
  Bookmark, HardDrive, Play, Loader2, Smartphone, ChevronDown
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import dynamic from 'next/dynamic';
import { searchImdbDirect } from '@/lib/clientImdb';
import { getFavorites } from '@/lib/player/favorites';

const FavoritesModal = dynamic(
  () => import("@/components/FavoritesModal"),
  { ssr: false }
);

const toolsLeft = [
  { name: 'IMDb Player', href: '/imdb-movie-stream-player', icon: Film, desc: 'Stream using IMDb IDs', starred: true },
  { name: 'IMDb↔TMDB', href: '/tools/imdb-tmdb-converter', icon: RefreshCw, desc: 'Convert media IDs', starred: true },
  { name: 'Movie Search', href: '/movie-search', icon: Search, desc: 'Find movies to watch', starred: true },
  { name: 'Paste & Play', href: '/play-direct-video-links', icon: PlaySquare, desc: 'Play direct video URLs' },
];

const toolsRight = [
  { name: 'HLS Player', href: '/hls-m3u8-stream-player', icon: MonitorPlay, desc: 'Play .m3u8 streams' },
  { name: 'Google Drive', href: '/google-drive-video-player', icon: Cloud, desc: 'Stream Drive links' },
  { name: 'Telegram Player', href: '/telegram-video-player', icon: Send, desc: 'Play Telegram videos' },
  { name: 'TeraBox Player', href: '/terabox-video-player', icon: HardDrive, desc: 'Play TeraBox videos' },
  { name: 'Subtitle Player', href: '/subtitle-video-player', icon: Type, desc: 'Play videos with subs' },
];

export function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [favCount, setFavCount] = useState(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [quickResults, setQuickResults] = useState<any[]>([]);
  const [quickLoading, setQuickLoading] = useState(false);
  const quickInputRef = useRef<HTMLInputElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const lastScrollY = useRef(0);

  useEffect(() => {
    const syncFavs = () => setFavCount(getFavorites().length);
    syncFavs();
    window.addEventListener('instantstream_favorites_updated', syncFavs);
    return () => window.removeEventListener('instantstream_favorites_updated', syncFavs);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      setAtTop(currentY < 60);
      if (currentY < 80) {
        setHidden(false);
      } else if (currentY > lastScrollY.current + 6) {
        setHidden(true);
      } else if (currentY < lastScrollY.current - 6) {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setIsSearchOpen(false);
    setToolsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((e.key === '/' && !isTyping) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        lastFocusedRef.current = document.activeElement as HTMLElement | null;
        setIsSearchOpen(true);
      } else if (e.key === 'Escape') {
        if (isSearchOpen) {
          setIsSearchOpen(false);
          lastFocusedRef.current?.focus();
        }
        if (toolsOpen) setToolsOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, toolsOpen, mobileMenuOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => quickInputRef.current?.focus(), 40);
    } else {
      setQuickQuery('');
      setQuickResults([]);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const trimmed = quickQuery.trim();
    if (!isSearchOpen || trimmed.length < 2) {
      setQuickResults([]);
      setQuickLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setQuickLoading(true);
      try {
        const data = await searchImdbDirect(trimmed, controller.signal);
        const ok = data?.Response === 'True' && Array.isArray(data.Search);
        setQuickResults(ok && data.Search ? data.Search.slice(0, 6) : []);
      } catch {
        // ignore abort
      } finally {
        if (!controller.signal.aborted) setQuickLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [quickQuery, isSearchOpen]);

  const openSearch = () => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setIsSearchOpen(true);
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
    setTimeout(() => lastFocusedRef.current?.focus(), 0);
  };

  return (
    <>
      <header
        style={{
          transform: hidden ? 'translateY(-100%)' : 'translateY(0)',
          transition: 'transform 260ms ease, background-color 200ms ease, border-color 200ms ease',
          backgroundColor: atTop ? 'rgba(9, 9, 11, 0.72)' : 'var(--bg-base)',
          backdropFilter: 'blur(12px)',
          borderBottomColor: atTop ? 'rgba(255, 255, 255, 0.06)' : 'var(--border)',
        }}
        className="fixed top-0 w-full z-50 border-b flex items-center h-14 md:h-[60px]"
      >
        <div className="w-full max-w-[1320px] mx-auto px-4 md:px-6 flex justify-between items-center gap-3">
          {/* Logo */}
          <Link
            href="/"
            prefetch={false}
            className="flex items-center gap-1.5 font-[family-name:var(--font-sora)] font-bold text-lg tracking-tight shrink-0"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span className="text-[var(--text-primary)]">Flux</span>
            <span className="text-[var(--accent)]">Plays</span>
          </Link>

          {/* Compact Desktop Nav */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5">
            <Link
              href="/"
              prefetch={false}
              className={`text-[13px] font-medium transition-colors ${
                pathname === '/' ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Home
            </Link>
            <Link
              href="/movie-search?type=movie"
              prefetch={false}
              className={`text-[13px] font-medium transition-colors ${
                pathname === '/movie-search' ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Movies
            </Link>
            <Link
              href="/movie-search?type=series"
              prefetch={false}
              className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Series
            </Link>

            {/* Tools Dropdown */}
            <div
              className="relative py-2"
              onMouseEnter={() => setToolsOpen(true)}
              onMouseLeave={() => setToolsOpen(false)}
            >
              <button
                type="button"
                aria-expanded={toolsOpen}
                onClick={() => setToolsOpen((o) => !o)}
                className={`text-[13px] font-medium transition-colors flex items-center gap-1 cursor-pointer ${
                  pathname?.startsWith('/tools') ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>Tools</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${toolsOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {toolsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute top-full left-1/2 -translate-x-1/2 pt-2"
                  >
                    <div className="bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-4 flex gap-4 w-[520px]">
                      <div className="flex-1 flex flex-col gap-1">
                        {toolsLeft.map((tool) => (
                          <Link
                            key={tool.name}
                            href={tool.href}
                            prefetch={false}
                            className="flex items-start gap-3 p-2 rounded-lg hover:bg-[var(--bg-surface)] transition-colors"
                          >
                            <tool.icon className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
                            <div>
                              <div className="flex items-center gap-1.5 text-[13px] font-[family-name:var(--font-sora)] font-semibold text-[var(--text-primary)]">
                                {tool.name}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)]">{tool.desc}</div>
                            </div>
                          </Link>
                        ))}
                      </div>
                      <div className="w-px bg-[var(--border)] my-1" />
                      <div className="flex-1 flex flex-col gap-1">
                        {toolsRight.map((tool) => (
                          <Link
                            key={tool.name}
                            href={tool.href}
                            prefetch={false}
                            className="flex items-start gap-3 p-2 rounded-lg hover:bg-[var(--bg-surface)] transition-colors"
                          >
                            <tool.icon className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
                            <div>
                              <div className="text-[13px] font-[family-name:var(--font-sora)] font-semibold text-[var(--text-primary)]">
                                {tool.name}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)]">{tool.desc}</div>
                            </div>
                          </Link>
                        ))}
                        <Link
                          href="/tools"
                          prefetch={false}
                          className="mt-1 px-2 py-1.5 text-[12px] font-semibold text-[var(--accent)] hover:underline"
                        >
                          View all tools →
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setIsFavoritesOpen(true)}
              className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>Saved</span>
              {favCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[var(--accent)]/20 text-[var(--accent)] text-[11px] font-bold">
                  {favCount}
                </span>
              )}
            </button>

            <a
              href="https://t.me/fluxplays"
              target="_blank"
              rel="noopener noreferrer"
              title="App releases, feature announcements and service updates."
              className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[#2AABEE] transition-colors flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5 text-[#2AABEE]" />
              <span>Telegram</span>
            </a>
          </nav>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openSearch}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]/80 hover:border-[var(--accent)]/60 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
              aria-label="Open quick search"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-muted)]">
                /
              </kbd>
            </button>

            <ThemeToggle />

            <Link
              href="/android"
              prefetch={false}
              className="inline-flex items-center gap-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg px-3.5 py-2 text-[12px] font-semibold transition-colors"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Get Android App</span>
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex lg:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={openSearch}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors cursor-pointer"
              aria-label="Search movies and series"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setIsFavoritesOpen(true)}
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors cursor-pointer"
              aria-label="Saved titles"
            >
              <Bookmark className={`w-5 h-5 ${favCount > 0 ? 'text-[#f5c518] fill-current' : ''}`} />
              {favCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[var(--accent)] text-white text-[10px] font-bold flex items-center justify-center">
                  {favCount > 9 ? '9+' : favCount}
                </span>
              )}
            </button>
            <ThemeToggle />
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="text-[var(--text-primary)] min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Panel */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="absolute top-full left-0 w-full bg-[var(--bg-surface)] border-b border-[var(--border)] overflow-hidden flex flex-col px-4 py-3 max-h-[80dvh] overflow-y-auto shadow-2xl"
            >
              <Link href="/" prefetch={false} className="flex items-center min-h-[44px] text-[15px] font-medium text-[var(--text-primary)] border-b border-[var(--border-subtle)]">
                Home
              </Link>
              <Link href="/movie-search?type=movie" prefetch={false} className="flex items-center min-h-[44px] text-[15px] font-medium text-[var(--text-primary)] border-b border-[var(--border-subtle)]">
                Movies
              </Link>
              <Link href="/movie-search?type=series" prefetch={false} className="flex items-center min-h-[44px] text-[15px] font-medium text-[var(--text-primary)] border-b border-[var(--border-subtle)]">
                Series
              </Link>
              <Link href="/tools" prefetch={false} className="flex items-center min-h-[44px] text-[15px] font-medium text-[var(--text-primary)] border-b border-[var(--border-subtle)]">
                Tools &amp; Players
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsFavoritesOpen(true);
                }}
                className="flex items-center justify-between min-h-[44px] text-[15px] font-medium text-[var(--text-primary)] border-b border-[var(--border-subtle)] text-left"
              >
                <span>Saved</span>
                {favCount > 0 && <span className="text-xs text-[var(--accent)] font-bold">{favCount}</span>}
              </button>
              <a
                href="https://t.me/fluxplays"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col justify-center py-2.5 border-b border-[var(--border-subtle)]"
              >
                <span className="flex items-center gap-2 text-[15px] font-medium text-[#2AABEE]">
                  <Send className="w-4 h-4" />
                  Telegram
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  App releases, feature announcements and service updates.
                </span>
              </a>

              <div className="pt-3 pb-2">
                <Link
                  href="/android"
                  prefetch={false}
                  className="flex items-center justify-center gap-2 w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-xl min-h-[44px] text-[14px] font-semibold"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Get Android App</span>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <FavoritesModal isOpen={isFavoritesOpen} onClose={() => setIsFavoritesOpen(false)} />

      {/* Global Quick Search Modal (/ or Cmd+K) */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick search"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[999] bg-black/75 backdrop-blur-md flex items-start justify-center pt-20 px-4"
            onClick={closeSearch}
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)]">
                {quickLoading ? (
                  <Loader2 className="w-5 h-5 text-[var(--accent)] animate-spin shrink-0" />
                ) : (
                  <Search className="w-5 h-5 text-[var(--text-muted)] shrink-0" />
                )}
                <label htmlFor="global-quick-search-input" className="sr-only">
                  Search movies or TV shows
                </label>
                <input
                  id="global-quick-search-input"
                  ref={quickInputRef}
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && quickQuery.trim()) {
                      closeSearch();
                      router.push(`/movie-search?q=${encodeURIComponent(quickQuery.trim())}`);
                    }
                  }}
                  placeholder="Search movies or TV shows..."
                  className="flex-1 bg-transparent border-none outline-none ring-0 text-[15px] text-[var(--text-primary)] placeholder-[var(--text-muted)]"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                  aria-label="Close search"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {quickResults.length > 0 && (
                <div className="divide-y divide-[var(--border-subtle)] max-h-[360px] overflow-y-auto">
                  {quickResults.map((item) => (
                    <button
                      type="button"
                      key={item.imdbID}
                      onClick={() => {
                        closeSearch();
                        router.push(`/imdb-movie-stream-player?id=${encodeURIComponent(item.imdbID)}`);
                      }}
                      className="w-full flex items-center gap-3.5 px-4 py-2.5 hover:bg-[var(--bg-elevated)] transition-colors text-left group cursor-pointer"
                    >
                      <div className="w-9 h-12 rounded overflow-hidden bg-[var(--bg-elevated)] shrink-0 flex items-center justify-center">
                        {item.Poster && item.Poster !== 'N/A' ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.Poster} alt={item.Title} width={36} height={48} className="w-full h-full object-cover" />
                        ) : (
                          <Film className="w-4 h-4 text-[var(--text-muted)]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-[family-name:var(--font-sora)] font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent)] truncate">
                          {item.Title}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {item.Year} • {item.Type === 'series' ? 'TV' : 'Movie'}
                        </p>
                      </div>
                      <Play className="w-4 h-4 text-[var(--accent)] opacity-70 group-hover:opacity-100 shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              {quickQuery.trim().length >= 2 && (
                <button
                  type="button"
                  onClick={() => {
                    closeSearch();
                    router.push(`/movie-search?q=${encodeURIComponent(quickQuery.trim())}`);
                  }}
                  className="w-full py-3 px-4 text-xs font-semibold text-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-elevated)]/60 border-t border-[var(--border-subtle)] cursor-pointer"
                >
                  Search full catalog for &ldquo;{quickQuery.trim()}&rdquo; →
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
