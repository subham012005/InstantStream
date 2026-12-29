"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, Play, ArrowLeft, Star, Clock, Calendar, Globe, Film, Bookmark, X } from "lucide-react";
import { isFavorite, toggleFavorite } from '@/lib/player/favorites';
import { ShareButton } from '@/components/ShareModal';
import FeaturedHero from '@/components/FeaturedHero';

interface OMDBSearchResult {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}

interface OMDBMovieDetail {
  Title: string;
  Year: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer?: string;
  Actors: string;
  Plot: string;
  Country?: string;
  imdbRating: string;
  imdbVotes: string;
  Poster: string;
  imdbID: string;
  Type?: string;
  Response: string;
  Error?: string;
}

const GENRES = ["Trending", "Action", "Comedy", "Drama", "Sci-Fi", "Horror", "Romance", "Thriller"];

const fetchMovieByIdFast = async (id: string): Promise<OMDBSearchResult> => {
  const cacheKey = `imdb_card_${id}`;
  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached) as OMDBSearchResult;
  } catch {}

  try {
    const imdbRes = await fetch(
      `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(id)}.json`
    );
    if (imdbRes.ok) {
      const data = await imdbRes.json();
      const match = (data?.d || []).find((item: any) => item?.id === id) || data?.d?.[0];
      if (match?.l) {
        const result: OMDBSearchResult = {
          Title: match.l,
          Year: match.y ? String(match.y) : "N/A",
          imdbID: id,
          Type: match.qid === "tvSeries" || match.qid === "tvMiniSeries" ? "series" : "movie",
          Poster: match.i?.imageUrl || "N/A",
        };
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(result));
        } catch {}
        return result;
      }
    }
  } catch {}

  const res = await fetch(`/api/omdb?id=${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error('OMDB failed');
  const data = await res.json();
  if (data.Response === 'False') throw new Error('OMDB not found');
  const fallback: OMDBSearchResult = {
    Title: data.Title,
    Year: data.Year,
    imdbID: data.imdbID,
    Type: data.Type || 'movie',
    Poster: data.Poster,
  };
  try {
    sessionStorage.setItem(cacheKey, JSON.stringify(fallback));
  } catch {}
  return fallback;
};

const fetchFullDetailsFast = async (imdbID: string): Promise<OMDBMovieDetail> => {
  const fetchOMDB = fetch(`/api/omdb?id=${encodeURIComponent(imdbID)}`)
    .then(res => {
      if (!res.ok) throw new Error('OMDB failed');
      return res.json();
    })
    .then(data => {
      if (data.Response === 'False') throw new Error('OMDB not found');
      return data as OMDBMovieDetail;
    });

  const fetchTMDB = fetch(`/api/tmdb-proxy?path=/find/${encodeURIComponent(imdbID)}&external_source=imdb_id`)
    .then(res => {
      if (!res.ok) throw new Error('TMDB failed');
      return res.json();
    })
    .then(data => {
      const result = data.movie_results?.[0] || data.tv_results?.[0];
      if (!result) throw new Error('TMDB not found');
      return {
        Title: result.title || result.name,
        Year: (result.release_date || result.first_air_date || 'N/A').split('-')[0],
        Released: result.release_date || result.first_air_date || 'N/A',
        Runtime: 'N/A',
        Genre: 'N/A',
        Director: 'N/A',
        Writer: 'N/A',
        Actors: 'N/A',
        Plot: result.overview || 'N/A',
        Country: 'N/A',
        imdbRating: result.vote_average ? String(result.vote_average) : 'N/A',
        imdbVotes: result.vote_count ? String(result.vote_count) : 'N/A',
        Poster: result.poster_path ? `https://image.tmdb.org/t/p/w500${result.poster_path}` : 'N/A',
        imdbID: imdbID,
        Type: data.movie_results?.length > 0 ? 'movie' : 'series',
        Response: 'True'
      } as OMDBMovieDetail;
    });

  return Promise.any([fetchOMDB, fetchTMDB]);
};

const DEFAULT_IMDB_IDS = [
  'tt0111161', 'tt0468569', 'tt1375666', 'tt0110912',
  'tt0137523', 'tt0816692', 'tt0245429', 'tt4154796'
];

function MovieCard({ item, onClick, index = 0 }: { item: OMDBSearchResult; onClick: () => void; index?: number }) {
  const [fav, setFav] = useState(false);

  useEffect(() => {
    setFav(isFavorite(item.imdbID));
    const handleUpdate = () => setFav(isFavorite(item.imdbID));
    window.addEventListener("instantstream_favorites_updated", handleUpdate);
    return () => window.removeEventListener("instantstream_favorites_updated", handleUpdate);
  }, [item.imdbID]);

  const handleToggleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = toggleFavorite({
      id: item.imdbID,
      title: item.Title,
      year: item.Year,
      type: item.Type === "series" ? "series" : "movie",
      poster: item.Poster && item.Poster !== "N/A" ? item.Poster : undefined,
    });
    setFav(updated);
  };

  return (
    <motion.div
      role="button"
      tabIndex={0}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index, 10) * 0.02 }}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className="group/card flex flex-col text-left relative cursor-pointer"
    >
      <div className="w-full aspect-[2/3] bg-[var(--bg-surface)] rounded-[14px] overflow-hidden relative border border-[var(--border)] group-hover/card:border-white/30 transition-all duration-300 fx-press">
        {item.Poster && item.Poster !== 'N/A' ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.Poster}
            alt={item.Title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover/card:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[var(--bg-elevated)]">
            <Film className="w-8 h-8 text-[var(--text-muted)]" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        {/* Center White Play Circle on Hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity duration-200 pointer-events-none">
          <div className="w-11 h-11 rounded-full bg-white text-black flex items-center justify-center shadow-lg">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </div>
        </div>

        {/* Share Button */}
        <ShareButton
          type="imdb"
          id={item.imdbID}
          title={item.Title}
          poster={item.Poster && item.Poster !== "N/A" ? item.Poster : undefined}
          iconOnly
          size="sm"
          variant="glass"
          className="absolute top-2.5 left-2.5 z-20 opacity-90 sm:opacity-0 sm:group-hover/card:opacity-100 transition-opacity duration-200"
        />

        {/* Favorite Bookmark Button */}
        <button
          type="button"
          onClick={handleToggleFav}
          aria-label={fav ? "Remove from favorites" : "Add to favorites"}
          className={`absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-200 cursor-pointer ${
            fav
              ? "bg-[var(--accent)] text-white opacity-100"
              : "bg-black/65 text-white/80 hover:text-white opacity-90 sm:opacity-0 sm:group-hover/card:opacity-100"
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${fav ? "fill-white" : ""}`} />
        </button>

        {/* Bottom Title & Metadata inside card */}
        <div className="absolute bottom-0 inset-x-0 p-3">
          <h3 className="font-[family-name:var(--font-sora)] font-semibold text-xs sm:text-sm text-white truncate">
            {item.Title}
          </h3>
          <div className="flex items-center justify-between text-[11px] text-white/75 mt-0.5">
            <span>{item.Year && item.Year !== 'N/A' ? item.Year : (item.Type === 'series' ? 'Series' : 'Movie')}</span>
            <span className="uppercase tracking-wider text-[10px] text-white/60">
              {item.Type === 'series' ? 'TV' : 'Movie'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function MovieSearchPage() {
  return (
    <React.Suspense fallback={
      <main className="min-h-screen relative pt-[100px] pb-16 px-4 md:px-8 max-w-[1200px] mx-auto flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-[var(--accent)]" />
      </main>
    }>
      <MovieSearchContent />
    </React.Suspense>
  );
}

function MovieSearchContent() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<OMDBSearchResult[]>([]);
  const [defaultMovies, setDefaultMovies] = useState<OMDBSearchResult[]>([]);
  const [loadingDefault, setLoadingDefault] = useState(true);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [errorSearch, setErrorSearch] = useState<string | null>(null);
  const [correctedQuery, setCorrectedQuery] = useState<string | null>(null);

  const [selectedMovie, setSelectedMovie] = useState<OMDBMovieDetail | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [backdropUrl, setBackdropUrl] = useState<string | null>(null);
  const [tmdbDetails, setTmdbDetails] = useState<any>(null);
  const [isDetailFav, setIsDetailFav] = useState(false);

  const [activeGenre, setActiveGenre] = useState("Trending");
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    if (selectedMovie?.imdbID) {
      setIsDetailFav(isFavorite(selectedMovie.imdbID));
    }
  }, [selectedMovie]);

  const handleToggleDetailFav = () => {
    if (!selectedMovie?.imdbID) return;
    const updated = toggleFavorite({
      id: selectedMovie.imdbID,
      title: selectedMovie.Title,
      year: selectedMovie.Year,
      type: selectedMovie.Type === "series" ? "series" : "movie",
      poster: selectedMovie.Poster && selectedMovie.Poster !== "N/A" ? selectedMovie.Poster : undefined,
    });
    setIsDetailFav(updated);
  };

  // Auto-search whenever the URL 'q', 'genre', 'provider', or 'type' parameter changes
  useEffect(() => {
    const q = searchParams?.get('q');
    const genre = searchParams?.get('genre');
    const provider = searchParams?.get('provider');
    const typeParam = searchParams?.get('type');

    if (provider) {
      setQuery('');
      setActiveGenre("Trending");
      const doProviderFetch = async () => {
        setLoadingSearch(true);
        setErrorSearch(null);
        setResults([]);
        setCorrectedQuery(null);
        setSelectedMovie(null);
        setErrorDetails(null);
        try {
          const discRes = await fetch('/api/discovery');
          if (discRes.ok) {
            const disc = await discRes.json();
            if (!disc?.fallback) {
              const matchedRow = (disc.platformRows || []).find(
                (r: any) => String(r.providerId) === String(provider)
              );
              const rawPool = matchedRow?.items?.length
                ? matchedRow.items
                : (disc.platformRows || []).flatMap((r: any) => r.items || []);
              const mapped: OMDBSearchResult[] = rawPool.map((m: any) => ({
                Title: m.title,
                Year: m.year || 'N/A',
                imdbID: String(m.id),
                Type: m.type === 'series' ? 'series' : 'movie',
                Poster: m.poster || 'N/A',
              }));
              const unique = mapped.filter((item, idx, arr) => idx === arr.findIndex((x) => x.imdbID === item.imdbID));
              if (unique.length > 0) {
                setResults(unique);
                return;
              }
            }
          }
          const fetched = await Promise.all(
            DEFAULT_IMDB_IDS.map(async (id) => {
              try {
                return await fetchMovieByIdFast(id);
              } catch {
                return null;
              }
            })
          );
          setResults(fetched.filter(Boolean) as OMDBSearchResult[]);
        } catch {
          setErrorSearch('An error occurred loading provider titles.');
        } finally {
          setLoadingSearch(false);
        }
      };
      doProviderFetch();
    } else if (q) {
      setQuery(q);
      setActiveGenre("Trending");
      const doSearch = async () => {
        setLoadingSearch(true);
        setErrorSearch(null);
        setResults([]);
        setCorrectedQuery(null);
        setSelectedMovie(null);
        setErrorDetails(null);

        try {
          const { searchImdbDirect } = await import('@/lib/clientImdb');
          const data: any = await searchImdbDirect(q);
          if (data.Response !== 'True' || !data.Search?.length) {
            throw new Error('No results');
          }
          // Deduplicate results by imdbID
          const unique = (data.Search || []).filter(
            (item: OMDBSearchResult, idx: number, arr: OMDBSearchResult[]) =>
              idx === arr.findIndex((x) => x.imdbID === item.imdbID)
          );
          setResults(unique);
          if (data.CorrectedQuery) setCorrectedQuery(data.CorrectedQuery);
        } catch {
          setErrorSearch('No movies found');
        } finally {
          setLoadingSearch(false);
        }
      };

      doSearch();
    } else if (genre) {
      setQuery('');
      setActiveGenre(genre);
      const doGenreFetch = async () => {
        setLoadingSearch(true);
        setErrorSearch(null);
        setResults([]);
        setCorrectedQuery(null);
        setSelectedMovie(null);
        setErrorDetails(null);

        try {
          let genreIds = [...DEFAULT_IMDB_IDS];
          try {
            const scrapeRes = await fetch(`/api/imdb-scrape?genre=${encodeURIComponent(genre)}`);
            if (scrapeRes.ok) {
              const data = await scrapeRes.json();
              if (data.Response === 'True' && data.ids?.length > 0) {
                genreIds = data.ids;
              }
            }
          } catch { }

          const fetched = await Promise.all(
            genreIds.map(async (id) => {
              try {
                return await fetchMovieByIdFast(id);
              } catch (e) {
                return null;
              }
            })
          );
          const valid = fetched.filter(Boolean) as OMDBSearchResult[];
          const unique = valid.filter((item, idx, arr) => idx === arr.findIndex((x) => x.imdbID === item.imdbID));
          setResults(unique);
        } catch {
          setErrorSearch('An error occurred loading genre movies.');
        } finally {
          setLoadingSearch(false);
        }
      };
      doGenreFetch();
    } else if (typeParam === 'series' || typeParam === 'movie') {
      const targetType = typeParam === 'series' ? 'series' : 'movie';
      setQuery('');
      setActiveGenre(targetType === 'series' ? 'Series' : 'Movies');
      const doTypeFetch = async () => {
        setLoadingSearch(true);
        setErrorSearch(null);
        setResults([]);
        setCorrectedQuery(null);
        setSelectedMovie(null);
        setErrorDetails(null);
        try {
          const discRes = await fetch('/api/discovery');
          if (discRes.ok) {
            const disc = await discRes.json();
            if (!disc?.fallback) {
              const rawPool = targetType === 'series'
                ? [
                    ...(disc.trendingTV || []),
                    ...((disc.catalogRows || []).filter((r: any) => r.media === 'series').flatMap((r: any) => r.items || [])),
                  ]
                : [
                    ...((disc.platformRows || []).flatMap((r: any) => r.items || [])),
                    ...((disc.catalogRows || []).filter((r: any) => r.media === 'movie').flatMap((r: any) => r.items || [])),
                  ];
              const mapped: OMDBSearchResult[] = rawPool.map((m: any) => ({
                Title: m.title,
                Year: m.year || 'N/A',
                imdbID: String(m.id),
                Type: m.type === 'series' ? 'series' : 'movie',
                Poster: m.poster || 'N/A',
              }));
              const unique = mapped.filter((item, idx, arr) => idx === arr.findIndex((x) => x.imdbID === item.imdbID));
              if (unique.length > 0) {
                setResults(unique.slice(0, 36));
                return;
              }
            }
          }

          const fallbackIds = targetType === 'series'
            ? ['tt0903747', 'tt4574334', 'tt0944947', 'tt1190634', 'tt11198330', 'tt3581920', 'tt5753856', 'tt13443470']
            : DEFAULT_IMDB_IDS;
          const fetched = await Promise.all(
            fallbackIds.map(async (id) => {
              try {
                return await fetchMovieByIdFast(id);
              } catch {
                return null;
              }
            })
          );
          setResults(fetched.filter(Boolean) as OMDBSearchResult[]);
        } catch {
          setErrorSearch('An error occurred loading titles.');
        } finally {
          setLoadingSearch(false);
        }
      };
      doTypeFetch();
    } else {
      setQuery('');
      setActiveGenre("Trending");
      setResults([]);
    }
  }, [searchParams]);

  // Fetch default popular movies on mount (from /api/discovery with IMDb fallback)
  useEffect(() => {
    const fetchDefaults = async () => {
      setLoadingDefault(true);
      try {
        try {
          const discRes = await fetch('/api/discovery');
          if (discRes.ok) {
            const disc = await discRes.json();
            if (!disc?.fallback) {
              const rawPool = [
                ...((disc.platformRows || []).flatMap((r: any) => r.items || [])),
                ...(disc.trendingTV || []).slice(0, 8),
                ...((disc.catalogRows || []).slice(0, 3).flatMap((r: any) => r.items || [])),
              ];
              const mapped: OMDBSearchResult[] = rawPool.map((m: any) => ({
                Title: m.title,
                Year: m.year || 'N/A',
                imdbID: String(m.id),
                Type: m.type === 'series' ? 'series' : 'movie',
                Poster: m.poster || 'N/A',
              }));
              const unique = mapped.filter((item, idx, arr) => idx === arr.findIndex((x) => x.imdbID === item.imdbID));
              if (unique.length > 0) {
                setDefaultMovies(unique.slice(0, 24));
                return;
              }
            }
          }
        } catch {}

        let defaultIds = [...DEFAULT_IMDB_IDS];
        try {
          const scrapeRes = await fetch(`/api/imdb-scrape?genre=Trending`);
          if (scrapeRes.ok) {
            const data = await scrapeRes.json();
            if (data.Response === 'True' && data.ids?.length > 0) {
              defaultIds = data.ids;
            }
          }
        } catch { }

        const fetched = await Promise.all(
          defaultIds.map(async (id) => {
            try {
              return await fetchMovieByIdFast(id);
            } catch (e) {
              return null;
            }
          })
        );
        const valid = fetched.filter(Boolean) as OMDBSearchResult[];
        const unique = valid.filter((item, idx, arr) => idx === arr.findIndex((x) => x.imdbID === item.imdbID));
        setDefaultMovies(unique);
      } catch {
        // silently fail — page still usable
      } finally {
        setLoadingDefault(false);
      }
    };
    fetchDefaults();
  }, []);

  // Auto-scroll to top when cinematic view opens
  useEffect(() => {
    if (selectedMovie || loadingDetails) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedMovie, loadingDetails]);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    // Push the new query to the URL, triggering the useEffect
    router.push(`/movie-search?q=${encodeURIComponent(query.trim())}`);
  };

  const fetchDetails = async (imdbID: string) => {
    if (!imdbID.startsWith('tt')) {
      router.push(`/imdb-movie-stream-player?id=${encodeURIComponent(imdbID)}`);
      return;
    }
    setLoadingDetails(true);
    setErrorDetails(null);
    setSelectedMovie(null);
    setBackdropUrl(null);
    setTmdbDetails(null);

    try {
      const data = await fetchFullDetailsFast(imdbID);
      setSelectedMovie(data);
      // Also fetch backdrop from TMDB
        try {
          const tmdbRes = await fetch(`/api/tmdb-proxy?path=/find/${imdbID}&external_source=imdb_id`);
          if (tmdbRes.ok) {
            const tmdbData = await tmdbRes.json();
            const result = tmdbData.movie_results?.[0] || tmdbData.tv_results?.[0];
            const type = tmdbData.movie_results?.length > 0 ? "movie" : "tv";
            if (result) {
              if (result.backdrop_path) {
                setBackdropUrl(`https://image.tmdb.org/t/p/original${result.backdrop_path}`);
              }
              // Fetch extended details
              const detailsRes = await fetch(`/api/tmdb-proxy?path=/${type}/${result.id}&append_to_response=credits,reviews`);
              if (detailsRes.ok) {
                const details = await detailsRes.json();
                setTmdbDetails(details);
              }
            }
          }
        } catch (e) {
          console.error("Failed to fetch backdrop", e);
        }
    } catch (err: any) {
      setErrorDetails(err.message || 'An error occurred fetching details.');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleGenreClick = (genre: string) => {
    setActiveGenre(genre);
    if (genre !== "Trending") {
      router.push(`/movie-search?genre=${encodeURIComponent(genre)}`);
    } else {
      router.push(`/movie-search`);
    }
  };

  // 1. Render Loading State for detail view
  if (loadingDetails) {
    return (
      <main className="min-h-screen pt-[100px] pb-16 px-4 max-w-[1200px] mx-auto flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-[var(--accent)] mb-4" />
        <h2 className="text-xl font-[family-name:var(--font-sora)] text-[var(--text-primary)] animate-pulse">Loading Cinematic Experience...</h2>
      </main>
    );
  }

  // 2. Render Detail View (Cinematic Screen)
  if (selectedMovie) {
    const hasPoster = backdropUrl || (selectedMovie.Poster && selectedMovie.Poster !== "N/A");
    const displayImage = backdropUrl || selectedMovie.Poster;

    return (
      <motion.main
        key="preview"
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-50 bg-[#000000] text-white overflow-hidden"
      >
        {/* Full-Screen Hero Section */}
        <div className="relative w-full h-screen flex flex-col justify-end">
        {/* Background Image with Gradients */}
        {hasPoster && (
          <div className="absolute inset-0 w-full h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayImage}
              alt={selectedMovie.Title || "Poster"}
              className={`w-full h-full object-cover saturate-150 contrast-110 ${backdropUrl ? 'object-center' : 'object-top'}`}
            />
            {/* Subtle overlay to ensure text is readable without killing the image brightness */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#000000] via-[#000000]/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#000000] via-[#000000]/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#000000]/60 via-[#000000]/10 to-transparent" />
          </div>
        )}

        {/* Back Button */}
        <button
          onClick={() => setSelectedMovie(null)}
          className="absolute top-8 left-8 z-20 flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>

        {/* Content Container */}
        <div className="absolute bottom-0 left-0 w-full p-8 md:p-16 lg:p-24 z-10 flex flex-col justify-end">
          <div className="max-w-4xl">
            {/* Title */}
            <h1
              className="font-black text-6xl md:text-8xl lg:text-[100px] text-white mb-6 leading-none tracking-tight drop-shadow-2xl"
              style={{ fontFamily: "var(--font-sora)" }}
            >
              {selectedMovie.Title}
            </h1>

            {/* Metadata Row */}
            <div className="flex flex-wrap items-center gap-4 text-sm md:text-base font-bold text-[#a8a8a8] mb-6">
              {selectedMovie.imdbRating && selectedMovie.imdbRating !== "N/A" && (
                <span className="flex items-center gap-1.5 text-[#F5C518]">
                  <Star className="w-5 h-5 fill-[#F5C518]" />
                  {Math.round(Number(selectedMovie.imdbRating) * 10) || selectedMovie.imdbRating}% Match
                </span>
              )}
              {selectedMovie.Year && selectedMovie.Year !== "N/A" && (
                <span className="text-white drop-shadow-md">{selectedMovie.Year}</span>
              )}
              <span className="px-2 py-0.5 border border-[#404040] text-xs text-[#a8a8a8] rounded uppercase">
                {selectedMovie.Type === "series" ? "Series" : "Movie"}
              </span>
              <span className="px-2 py-0.5 border border-[#404040] text-xs text-[#a8a8a8] rounded uppercase">
                HD
              </span>
            </div>

            {/* Overview */}
            {selectedMovie.Plot && selectedMovie.Plot !== "N/A" && (
              <p 
                className="text-base md:text-lg text-white/90 line-clamp-3 leading-relaxed mb-10 max-w-2xl drop-shadow-md font-medium" 
                style={{ fontFamily: "var(--font-dm-sans)" }}
              >
                {selectedMovie.Plot}
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={`/imdb-movie-stream-player?id=${selectedMovie.imdbID}`}
                className="group relative flex items-center justify-center gap-3 bg-white text-black px-10 md:px-14 py-3 md:py-4 rounded-[4px] font-extrabold text-xl transition-all transform hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:shadow-[0_0_50px_rgba(255,255,255,0.6)]"
              >
                {/* Inner Glow Effect */}
                <div className="absolute inset-0 bg-white/50 rounded-[4px] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <Play className="relative z-10 w-7 h-7 fill-black" />
                <span className="relative z-10">Play</span>
              </Link>

              <button
                onClick={handleToggleDetailFav}
                className={`flex items-center gap-2.5 px-6 py-3.5 rounded-[4px] font-bold text-base border transition-all cursor-pointer ${
                  isDetailFav
                    ? "bg-[var(--accent)] text-white border-[var(--accent)] shadow-[0_0_20px_rgba(230,59,46,0.3)] hover:bg-[var(--accent-hover)]"
                    : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                }`}
              >
                <Bookmark className={`w-5 h-5 ${isDetailFav ? "fill-white" : ""}`} />
                <span>{isDetailFav ? "In Favorites" : "Add to Favorites"}</span>
              </button>

              <ShareButton
                type="imdb"
                id={selectedMovie.imdbID}
                title={selectedMovie.Title}
                poster={
                  selectedMovie.Poster && selectedMovie.Poster !== "N/A"
                    ? selectedMovie.Poster
                    : undefined
                }
                size="lg"
                variant="outline"
                className="!rounded-[4px] px-6 py-3.5 text-base font-bold"
              />
            </div>

            {/* Mini Cast Row */}
            {tmdbDetails?.credits?.cast?.length > 0 && (
              <div className="mt-10 flex flex-col gap-3">
                <p className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">Starring</p>
                <div className="flex flex-wrap items-center gap-3">
                  {tmdbDetails.credits.cast.slice(0, 4).map((actor: any) => (
                    <div key={actor.id} className="flex items-center gap-3 bg-white/5 pr-4 rounded-full border border-white/10 backdrop-blur-md shadow-lg transition-transform hover:bg-white/10 cursor-default">
                      {actor.profile_path ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={`https://image.tmdb.org/t/p/w200${actor.profile_path}`} alt={actor.name} className="w-10 h-10 rounded-full object-cover shadow-inner" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">{actor.name.charAt(0)}</div>
                      )}
                      <div className="flex flex-col py-1">
                        <span className="text-white/90 text-sm font-bold leading-tight">{actor.name}</span>
                        <span className="text-white/40 text-[10px] leading-tight truncate max-w-[100px]">{actor.character}</span>
                      </div>
                    </div>
                  ))}
                  {tmdbDetails.credits.cast.length > 4 && (
                    <span className="text-white/40 text-xs font-medium ml-2">+{tmdbDetails.credits.cast.length - 4} more</span>
                  )}
                </div>
              </div>
            )}
            
          </div>
        </div>
        </div>
      </motion.main>
    );
  }

  // 3. Render Search Matrix Layout
  const currentType = searchParams?.get('type');
  const providerTitle = searchParams?.get('title');
  const heroMode: "all" | "movie" | "series" =
    currentType === 'series' ? 'series' : currentType === 'movie' ? 'movie' : 'all';

  const pageTitle =
    providerTitle
      ? providerTitle
      : searchParams?.get('q')
      ? `Results for "${searchParams.get('q')}"`
      : currentType === 'series'
      ? 'Top TV Shows & Series'
      : currentType === 'movie'
      ? 'Top Movies'
      : searchParams?.get('genre')
      ? `${searchParams.get('genre')} Movies`
      : 'Browse Catalog';

  return (
    <main className="relative min-h-screen bg-[var(--bg-base)] pb-16">
      {/* Subtle ambient hero tint wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[75vh] transition-colors duration-[600ms] ease-in-out"
        style={{
          background: "linear-gradient(180deg, var(--home-hero-chrome-bg) 0%, transparent 100%)",
        }}
      />

      {/* Full-Bleed Hero matching top Movies or Series */}
      <FeaturedHero mode={heroMode} />

      {/* Catalog Controls Bar */}
      <div className="relative z-10 w-full px-4 sm:px-8 lg:px-14 pt-6 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl sm:text-3xl font-[family-name:var(--font-sora)] font-bold tracking-tight text-[var(--text-primary)]">
          {pageTitle}
        </h2>

        {/* Inline Catalog Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) {
              router.push(`/movie-search?q=${encodeURIComponent(query.trim())}`);
            }
          }}
          className="flex items-center gap-2 w-full sm:w-80 px-3.5 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] focus-within:border-[var(--accent)] transition-colors"
        >
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies or series..."
            className="w-full bg-transparent border-none outline-none ring-0 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] p-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                router.push(currentType ? `/movie-search?type=${currentType}` : '/movie-search');
              }}
              aria-label="Clear search"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>
      </div>

      <div className="relative z-10 w-full px-4 sm:px-8 lg:px-14">

        {/* Skeleton Loaders — searching */}
        {loadingSearch && (
          <div className="animate-pulse">
            <p className="text-[var(--text-muted)] text-[14px] mb-[16px] font-[family-name:var(--font-dm-sans)]">Finding cinematic gems...</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="flex flex-col">
                  <div className="w-full aspect-[2/3] rounded-[14px] bg-white/5 border border-white/5 shadow-inner" />
                  <div className="h-[14px] w-[80%] rounded-[6px] mt-[12px] bg-white/5" />
                  <div className="h-[12px] w-[40%] rounded-[6px] mt-[8px] bg-white/5" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Default popular movies skeleton while loading */}
        {loadingDefault && !loadingSearch && results.length === 0 && (
          <div className="animate-pulse">
            <p className="text-[var(--text-muted)] text-[14px] mb-[16px] font-[family-name:var(--font-dm-sans)]">Curating masterpieces...</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="flex flex-col">
                  <div className="w-full aspect-[2/3] rounded-[14px] bg-white/5 border border-white/5 shadow-inner" />
                  <div className="h-[14px] w-[80%] rounded-[6px] mt-[12px] bg-white/5" />
                  <div className="h-[12px] w-[40%] rounded-[6px] mt-[8px] bg-white/5" />
                </div>
              ))}
            </div>
          </div>
        )}

        {errorSearch && (
          <div className="p-4 bg-red-500/10 text-red-500 rounded-[14px] border border-red-500/20 text-center font-medium max-w-2xl mx-auto">
            {errorSearch}
          </div>
        )}


        {/* Results Grid — after a search */}
        {results.length > 0 && !loadingSearch && (
          <div>
            {correctedQuery ? (
              <div className="p-4 bg-[var(--accent)]/10 text-[var(--text-primary)] rounded-[10px] border border-[var(--accent)]/20 text-center font-medium max-w-2xl mx-auto mb-8">
                Showing results for <span className="font-bold text-[var(--accent)]">{correctedQuery}</span>
              </div>
            ) : query.trim() ? (
              <p className="font-[family-name:var(--font-dm-sans)] text-[13px] text-[var(--text-muted)] mb-6">
                Results for &ldquo;<span className="text-[var(--text-secondary)]">{query}</span>&rdquo;
              </p>
            ) : activeGenre !== "Trending" && activeGenre !== "Movies" && activeGenre !== "Series" ? (
              <p className="font-[family-name:var(--font-dm-sans)] text-[13px] text-[var(--text-muted)] mb-6">
                Popular <span className="text-[var(--text-secondary)] font-bold">{activeGenre}</span> Movies
              </p>
            ) : null}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              <AnimatePresence>
                {results.map((item, index) => (
                  <MovieCard key={item.imdbID} item={item} index={index} onClick={() => fetchDetails(item.imdbID)} />
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Default popular movies — shown when no search active */}
        {results.length === 0 && !loadingSearch && !loadingDefault && (
          <div>
            <p className="font-[family-name:var(--font-dm-sans)] text-[13px] text-[var(--text-muted)] mb-6">
              {errorSearch ? '' : '🔥 Trending Now'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              <AnimatePresence>
                {defaultMovies.map((item, index) => (
                  <MovieCard key={item.imdbID} item={item} index={index} onClick={() => fetchDetails(item.imdbID)} />
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
