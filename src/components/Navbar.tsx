"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlaySquare, Film, RefreshCw, Search, MonitorPlay, Cloud, Send, Type, Menu, X,
  Bookmark, HardDrive, Play, Loader2, Smartphone, ChevronDown
} from 'lucide-react';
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
  return (
    <React.Suspense fallback={<div className="h-16 md:h-[72px]" />}>
      <NavbarContent />
    </React.Suspense>
  );
}

function NavbarContent() {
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
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeType = searchParams?.get('type');
  const [optimisticTab, setOptimisticTab] = useState<'home' | 'movies' | 'series' | null>(null);

  useEffect(() => {
    setOptimisticTab(null);
  }, [pathname, activeType]);

  const activeNavTab =
    optimisticTab ??
    (pathname === '/'
      ? 'home'
      : pathname === '/movie-search' && activeType === 'series'
      ? 'series'
      : pathname === '/movie-search'
      ? 'movies'
      : pathname?.startsWith('/tools')
      ? 'tools'
      : null);

  const isHomeActive = activeNavTab === 'home';
  const isMoviesActive = activeNavTab === 'movies';
  const isSeriesActive = activeNavTab === 'series';
  const isToolsActive = activeNavTab === 'tools';

  useEffect(() => {
    const syncFavs = () => setFavCount(getFavorites().length);
    syncFavs();
    window.addEventListener('instantstream_favorites_updated', syncFavs);
    return () => window.removeEventListener('instantstream_favorites_updated', syncFavs);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setAtTop(window.scrollY < 40);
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
        className="fixed top-0 inset-x-0 z-50 transition-[background-color,box-shadow,border-color] duration-[600ms] ease-in-out bg-transparent pointer-events-none"
      >
        {/* Main Header Row */}
        <div className="w-full px-4 sm:px-8 lg:px-14 h-16 md:h-[72px] flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] gap-3 pointer-events-auto">
          {/* Left Zone: Logo */}
          <div className="flex items-center justify-start">
            <Link
              href="/"
              prefetch={false}
              className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[var(--bg-surface)]/75 backdrop-blur-xl border border-[var(--border)]/70 shadow-sm font-[family-name:var(--font-sora)] font-bold text-base sm:text-lg tracking-tight shrink-0 fx-press"
            >
              <span className="w-7 h-7 rounded-full overflow-hidden bg-white border border-white/25 shadow-sm shrink-0 flex items-center justify-center" aria-hidden="true">
                <Image
                  src="/fluxplays-dot.jpg"
                  alt=""
                  width={28}
                  height={28}
                  sizes="28px"
                  className="w-full h-full object-cover scale-105"
                />
              </span>
              <span>
                <span className="text-[var(--text-primary)]">Flux</span>
                <span className="text-[var(--accent)]">Plays</span>
              </span>
            </Link>
          </div>

          {/* Center Zone: Floating Pill Nav (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-[var(--bg-surface)]/80 backdrop-blur-xl border border-[var(--border)]/80 shadow-[0_8px_32px_rgba(0,0,0,0.28)]"
          >
            <Link
              href="/"
              onClick={() => setOptimisticTab('home')}
              aria-current={isHomeActive ? 'page' : undefined}
              className={`relative px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors duration-150 ${
                isHomeActive
                  ? 'text-[var(--bg-base)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60'
              }`}
            >
              {isHomeActive && (
                <motion.span
                  layoutId="navbar-active-pill"
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 rounded-full bg-[var(--text-primary)] shadow-sm"
                />
              )}
              <span className="relative z-10">Home</span>
            </Link>
            <Link
              href="/movie-search?type=movie"
              onClick={() => setOptimisticTab('movies')}
              aria-current={isMoviesActive ? 'page' : undefined}
              className={`relative px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors duration-150 ${
                isMoviesActive
                  ? 'text-[var(--bg-base)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60'
              }`}
            >
              {isMoviesActive && (
                <motion.span
                  layoutId="navbar-active-pill"
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 rounded-full bg-[var(--text-primary)] shadow-sm"
                />
              )}
              <span className="relative z-10">Movies</span>
            </Link>
            <Link
              href="/movie-search?type=series"
              onClick={() => setOptimisticTab('series')}
              aria-current={isSeriesActive ? 'page' : undefined}
              className={`relative px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors duration-150 ${
                isSeriesActive
                  ? 'text-[var(--bg-base)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60'
              }`}
            >
              {isSeriesActive && (
                <motion.span
                  layoutId="navbar-active-pill"
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 rounded-full bg-[var(--text-primary)] shadow-sm"
                />
              )}
              <span className="relative z-10">Series</span>
            </Link>

            {/* Tools Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setToolsOpen(true)}
              onMouseLeave={() => setToolsOpen(false)}
            >
              <button
                type="button"
                aria-expanded={toolsOpen}
                onClick={() => setToolsOpen((o) => !o)}
                className={`relative px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors duration-150 flex items-center gap-1 cursor-pointer ${
                  isToolsActive
                    ? 'text-[var(--bg-base)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60'
                }`}
              >
                {isToolsActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-full bg-[var(--text-primary)] shadow-sm"
                  />
                )}
                <span className="relative z-10">Tools</span>
                <ChevronDown className={`relative z-10 w-3.5 h-3.5 transition-transform duration-200 ${toolsOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {toolsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute top-full left-1/2 -translate-x-1/2 pt-3"
                  >
                    <div className="bg-[var(--bg-elevated)]/95 backdrop-blur-xl border border-[var(--border)] rounded-2xl shadow-[0_16px_44px_rgba(0,0,0,0.5)] p-4 flex gap-4 w-[520px]">
                      <div className="flex-1 flex flex-col gap-1">
                        {toolsLeft.map((tool) => (
                          <Link
                            key={tool.name}
                            href={tool.href}
                            prefetch={false}
                            className="flex items-start gap-3 p-2 rounded-xl hover:bg-[var(--bg-surface)] transition-colors"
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
                            className="flex items-start gap-3 p-2 rounded-xl hover:bg-[var(--bg-surface)] transition-colors"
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
              className="px-4 py-1.5 rounded-full text-[13px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60 transition-all duration-200 flex items-center gap-1.5 cursor-pointer fx-press"
            >
              <span>Saved</span>
              {favCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[var(--accent)] text-white text-[10px] font-bold">
                  {favCount}
                </span>
              )}
            </button>
          </nav>

          {/* Right Zone: Floating Utility Pill (Desktop) */}
          <div className="hidden lg:flex items-center justify-end">
            <div className="flex items-center gap-1.5 p-1 rounded-full bg-[var(--bg-surface)]/80 backdrop-blur-xl border border-[var(--border)]/80 shadow-[0_8px_32px_rgba(0,0,0,0.28)]">
              <button
                type="button"
                onClick={openSearch}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-[var(--bg-elevated)]/70 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer fx-press"
                aria-label="Open quick search"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search</span>
                <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-muted)]">
                  /
                </kbd>
              </button>

              <a
                href="https://t.me/fluxplays"
                target="_blank"
                rel="noopener noreferrer"
                title="Telegram updates"
                aria-label="Join FluxPlays on Telegram"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[#2AABEE] hover:bg-[var(--bg-elevated)]/70 transition-colors fx-press"
              >
                <Send className="w-3.5 h-3.5" />
              </a>

              <Link
                href="/android"
                prefetch={false}
                className="inline-flex items-center gap-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all fx-press"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>App</span>
              </Link>
            </div>
          </div>

          {/* Mobile Actions Pill */}
          <div className="flex lg:hidden items-center gap-1 p-1 rounded-full bg-[var(--bg-surface)]/80 backdrop-blur-xl border border-[var(--border)]/80 shadow-md">
            <button
              type="button"
              onClick={openSearch}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60 transition-colors cursor-pointer fx-press"
              aria-label="Search movies and series"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsFavoritesOpen(true)}
              className="relative min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60 transition-colors cursor-pointer fx-press"
              aria-label="Saved titles"
            >
              <Bookmark className={`w-4 h-4 ${favCount > 0 ? 'text-[#f5c518] fill-current' : ''}`} />
              {favCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[var(--accent)] text-white text-[9px] font-bold flex items-center justify-center">
                  {favCount > 9 ? '9+' : favCount}
                </span>
              )}
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="text-[var(--text-primary)] min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-[var(--bg-elevated)]/60 cursor-pointer fx-press"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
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
            className="fixed inset-0 w-screen h-dvh z-[999] bg-black/75 backdrop-blur-md flex items-start justify-center pt-20 px-4"
            onClick={closeSearch}
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="mx-auto w-[min(100%,36rem)] rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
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
