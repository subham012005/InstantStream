"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { resolveTmdbFromImdbClient } from "@/lib/clientImdb";
import {
  Film,
  Play,
  Search,
  AlertTriangle,
  ArrowLeft,
  Star,
  CalendarDays,
  Clock,
  ChevronRight,
  RotateCw,
  Bookmark,
  BookmarkCheck,
  Maximize,
  Moon,
  Sun,
  Server,
  X,
} from "lucide-react";
import type { LandingPageData } from "@/app/landingPagesData";
import { useSearchParams, useRouter } from "next/navigation";
import { saveWatchProgress, getWatchProgress } from "@/lib/player/history";
import { isFavorite, toggleFavorite } from "@/lib/player/favorites";
import { ShareButton } from "@/components/ShareModal";

interface MovieMeta {
  title: string;
  year: string;
  poster: string | null;
  backdrop?: string | null;
  logo?: string | null;
  rating: string;
  overview: string;
  genre?: string;
  director?: string;
  writer?: string;
  actors?: string;
  runtime?: string;
  released?: string;
  language?: string;
  type?: string;
  totalSeasons?: string;
}

interface StreamResponse {
  imdbId: string;
  url: string;
  type: "hls" | "mp4";
  provider: string;
  movie: MovieMeta | null;
  playerUrl: string;
  playerSource: "Gemma" | "VixSrc";
  error?: string;
}

const EXAMPLES = ["tt0111161", "tt0468569", "tt1375666", "tt0110912"];

const IMDbYellow = "#F5C518";

export default function ImdbPlayerClient({ data }: { data: LandingPageData }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialId = searchParams.get("id");
  const initialSeasonParam = parseInt(searchParams.get("s") || "", 10);
  const initialEpisodeParam = parseInt(searchParams.get("e") || "", 10);
  const autoPlayFired = useRef(false);
  const [isInitialLoading, setIsInitialLoading] = useState(!!initialId);

  const getPreferredThirdPartyServer = (hasTmdb = true) => {
    if (hasTmdb && !adminConfigRef.current?.disabledServers?.["server1"]) {
      return "server1";
    }
    if (!adminConfigRef.current?.disabledServers?.["server3"]) {
      return "server3";
    }
    return "server2";
  };

  const [imdbId, setImdbId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [streamData, setStreamData] = useState<StreamResponse | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shake, setShake] = useState(false);
  const [tmdbId, setTmdbId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const [selectedPlayerUrl, setSelectedPlayerUrl] = useState<string>("");
  const [selectedServerId, setSelectedServerId] = useState<string>("server1");
  const [adminConfig, setAdminConfig] = useState<any>(null);
  const adminConfigRef = useRef<any>(null);

  const [selectedSeason, setSelectedSeason] = useState<number>(
    Number.isFinite(initialSeasonParam) && initialSeasonParam > 0 ? initialSeasonParam : 1
  );
  const [selectedEpisode, setSelectedEpisode] = useState<number>(
    Number.isFinite(initialEpisodeParam) && initialEpisodeParam > 0 ? initialEpisodeParam : 1
  );
  const [episodeCount, setEpisodeCount] = useState<number>(0);
  const [isFav, setIsFav] = useState<boolean>(false);
  const [cinemaMode, setCinemaMode] = useState<boolean>(false);
  const [theaterMode, setTheaterMode] = useState<boolean>(true);
  const [serverDrawerOpen, setServerDrawerOpen] = useState<boolean>(false);
  const [iframeLoading, setIframeLoading] = useState<boolean>(true);
  const [iframeError, setIframeError] = useState<boolean>(false);
  const [iframeRetryCount, setIframeRetryCount] = useState<number>(0);
  const [iframeReloadKey, setIframeReloadKey] = useState<number>(0);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("fluxplays_player_state", { detail: { playing: isPlaying } }));
    return () => {
      window.dispatchEvent(new CustomEvent("fluxplays_player_state", { detail: { playing: false } }));
    };
  }, [isPlaying]);

  useEffect(() => {
    const favId = streamData?.imdbId || tmdbId;
    if (favId) {
      setIsFav(isFavorite(favId));
    }
  }, [streamData?.imdbId, tmdbId]);

  useEffect(() => {
    const applyAdminConfig = (data: any) => {
      if (!data || data.error) return;
      setAdminConfig(data);
      adminConfigRef.current = data;
      setSelectedServerId((prev) =>
        data?.disabledServers?.[prev] ? "server1" : prev
      );
    };

    try {
      const cachedRaw = sessionStorage.getItem("admin_settings_cache");
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached?.ts && Date.now() - cached.ts < 10 * 60 * 1000) {
          applyAdminConfig(cached.data);
          return;
        }
      }
    } catch {}

    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          applyAdminConfig(data);
        }
        try {
          sessionStorage.setItem(
            "admin_settings_cache",
            JSON.stringify({ ts: Date.now(), data: data || {} }),
          );
        } catch {}
      })
      .catch(() => {});
  }, []);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleSearch = async (id = imdbId.trim()) => {
    if (!id) {
      setError("Please enter an ID.");
      triggerShake();
      return false;
    }
    const isImdb = /^tt\d{7,8}$/.test(id);
    const isTmdb = /^\d+$/.test(id);
    if (!isImdb && !isTmdb) {
      setError(
        "Invalid format. Use IMDb ID (e.g., tt0111161) or TMDB ID (e.g., 12345).",
      );
      triggerShake();
      return false;
    }

    setLoading(true);
    setError("");
    setStreamData(null);
    setIsPlaying(false);
    setTmdbId(null);
    try {
      let resolvedTmdbId: string | null = null;
      let resolvedImdbId: string | null = null;
      let omdbData: any = null;

      if (isImdb) {
        resolvedImdbId = id;

        const fetchOmdbCached = async () => {
          const cacheKey = `omdb_meta_${id}`;
          try {
            const cached = sessionStorage.getItem(cacheKey);
            if (cached) return JSON.parse(cached);
          } catch {}
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 4000);
          try {
            const r = await fetch(`/api/omdb?id=${id}`, { signal: controller.signal });
            if (!r.ok) return null;
            const d = await r.json();
            if (d && d.Response !== "False") {
              try {
                sessionStorage.setItem(cacheKey, JSON.stringify(d));
              } catch {}
              return d;
            }
            return null;
          } catch {
            return null;
          } finally {
            clearTimeout(timer);
          }
        };

        const fetchImdbSuggestionMeta = async () => {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 3500);
          try {
            const r = await fetch(
              `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(id)}.json`,
              { signal: controller.signal }
            );
            if (!r.ok) return null;
            const data = await r.json();
            const match = (data?.d || []).find((item: any) => item?.id === id) || data?.d?.[0];
            if (!match?.l) return null;
            return {
              Title: match.l,
              Year: match.y ? String(match.y) : "",
              Poster: match.i?.imageUrl || "N/A",
              Actors: match.s || "N/A",
              Type: match.qid === "tvSeries" || match.qid === "tvMiniSeries" ? "series" : "movie",
              Response: "True",
            };
          } catch {
            return null;
          } finally {
            clearTimeout(timer);
          }
        };

        const fastestTmdbPromise = resolveTmdbFromImdbClient(id);

        // Wait for OMDb (fast metadata), IMDb suggestion fallback, and the client-side TMDB resolver
        const [omdbRes, imdbSugRes, fastTmdb] = await Promise.all([
          fetchOmdbCached(),
          fetchImdbSuggestionMeta(),
          Promise.race([
            fastestTmdbPromise,
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
          ]),
        ]);

        omdbData = omdbRes && omdbRes.Response !== "False" ? omdbRes : imdbSugRes;
        if (omdbData && imdbSugRes) {
          if (!omdbData.Title || omdbData.Title === "N/A") omdbData.Title = imdbSugRes.Title;
          if (!omdbData.Year || omdbData.Year === "N/A") omdbData.Year = imdbSugRes.Year;
          if (!omdbData.Poster || omdbData.Poster === "N/A") omdbData.Poster = imdbSugRes.Poster;
          if (!omdbData.Actors || omdbData.Actors === "N/A") omdbData.Actors = imdbSugRes.Actors;
          if (!omdbData.Type) omdbData.Type = imdbSugRes.Type;
        }
        resolvedTmdbId = fastTmdb;

        // If client-side TMDB resolution didn't finish within 1.2s, keep listening in background
        if (!resolvedTmdbId) {
          fastestTmdbPromise.then((lateTmdb) => {
            if (lateTmdb) {
              setTmdbId(lateTmdb);
            }
          });
        }
      } else {
        resolvedTmdbId = id;
        const movieUrl = `/api/tmdb-proxy?path=/movie/${id}`;
        const tvUrl = `/api/tmdb-proxy?path=/tv/${id}`;

        // 1. Instant local discovery cache lookup (works even if TMDB is ISP-blocked)
        let cachedDiscoveryItem: any = null;
        try {
          const raw = localStorage.getItem("fluxplays_below_fold_v1");
          if (raw) {
            const parsed = JSON.parse(raw)?.data;
            const pool = [
              ...(parsed?.trendingTV || []),
              ...((parsed?.platformRows || []).flatMap((r: any) => r.items || [])),
              ...((parsed?.catalogRows || []).flatMap((r: any) => r.items || [])),
            ];
            cachedDiscoveryItem = pool.find((x: any) => String(x?.id) === String(id)) || null;
          }
        } catch {}

        const discFallbackPromise = cachedDiscoveryItem
          ? Promise.resolve(cachedDiscoveryItem)
          : fetch("/api/discovery", { signal: AbortSignal.timeout(2500) })
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (!d || d.fallback) return null;
                const pool = [
                  ...(d.trendingTV || []),
                  ...((d.platformRows || []).flatMap((r: any) => r.items || [])),
                  ...((d.catalogRows || []).flatMap((r: any) => r.items || [])),
                ];
                return pool.find((x: any) => String(x?.id) === String(id)) || null;
              })
              .catch(() => null);

        const [movieRes, tvRes, discMeta] = await Promise.allSettled([
          fetch(movieUrl, { signal: AbortSignal.timeout(2500) }).then((r) => (r.ok ? r.json() : null)),
          fetch(tvUrl, { signal: AbortSignal.timeout(2500) }).then((r) => (r.ok ? r.json() : null)),
          discFallbackPromise,
        ]);

        const movieData = movieRes.status === "fulfilled" && movieRes.value?.title ? movieRes.value : null;
        const tvData = !movieData && tvRes.status === "fulfilled" && tvRes.value?.name ? tvRes.value : null;
        const tmdbMeta = movieData || tvData;
        const discItem = discMeta.status === "fulfilled" ? discMeta.value : null;
        const tmdbType: "movie" | "series" = tvData ? "series" : discItem?.type === "series" ? "series" : "movie";

        if (movieData?.imdb_id) {
          resolvedImdbId = movieData.imdb_id;
        }

        if (tmdbMeta) {
          const rawDate = tmdbMeta.release_date || tmdbMeta.first_air_date || "";
          omdbData = {
            Title: tmdbMeta.title || tmdbMeta.name,
            Year: rawDate ? rawDate.split("-")[0] : "",
            Poster: tmdbMeta.poster_path
              ? `https://wsrv.nl/?url=${encodeURIComponent(`https://image.tmdb.org/t/p/w342${tmdbMeta.poster_path}`)}&output=webp&q=65&n=-1`
              : "N/A",
            Backdrop: tmdbMeta.backdrop_path
              ? `https://wsrv.nl/?url=${encodeURIComponent(`https://image.tmdb.org/t/p/w780${tmdbMeta.backdrop_path}`)}&output=webp&q=65&n=-1`
              : discItem?.backdrop || null,
            Logo: discItem?.logo || null,
            Plot: tmdbMeta.overview || "N/A",
            imdbRating: tmdbMeta.vote_average ? tmdbMeta.vote_average.toFixed(1) : "N/A",
            Type: tmdbType,
            totalSeasons: tmdbMeta.number_of_seasons ? String(tmdbMeta.number_of_seasons) : undefined,
            Response: "True",
          };
        } else if (discItem) {
          omdbData = {
            Title: discItem.title,
            Year: discItem.year || "",
            Poster: discItem.poster || "N/A",
            Backdrop: discItem.backdrop || null,
            Logo: discItem.logo || null,
            Plot: "N/A",
            imdbRating: discItem.rating || "N/A",
            Type: tmdbType,
            Response: "True",
          };
        }

        // Resolve IMDb ID in the background for Server 1 & Server 3 without blocking Server 2
        if (!resolvedImdbId) {
          const extPath = tmdbType === "series" ? `/tv/${id}/external_ids` : `/movie/${id}/external_ids`;
          fetch(`/api/tmdb-proxy?path=${encodeURIComponent(extPath)}`)
            .then((r) => (r.ok ? r.json() : null))
            .then(async (ext) => {
              if (ext?.imdb_id) {
                setImdbId(ext.imdb_id);
                setStreamData((prev) =>
                  prev
                    ? {
                        ...prev,
                        imdbId: ext.imdb_id,
                        playerUrl: `https://slast430did.com/play/${ext.imdb_id}`,
                      }
                    : prev
                );
                return;
              }
              // Fallback: resolve IMDb ID via IMDb suggestion CDN by title if TMDB proxy is blocked
              const titleToFind = omdbData?.Title;
              if (titleToFind) {
                const sugRes = await fetch(
                  `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(titleToFind)}.json`
                ).then((r) => (r.ok ? r.json() : null)).catch(() => null);
                const match = (sugRes?.d || []).find((m: any) => typeof m?.id === "string" && m.id.startsWith("tt"));
                if (match?.id) {
                  setImdbId(match.id);
                  setStreamData((prev) =>
                    prev
                      ? {
                          ...prev,
                          imdbId: match.id,
                          playerUrl: `https://slast430did.com/play/${match.id}`,
                        }
                      : prev
                  );
                }
              }
            })
            .catch(() => {});
        }
      }

      if (!resolvedImdbId && !resolvedTmdbId) {
        throw new Error("Could not resolve ID for the given input.");
      }

      setTmdbId(resolvedTmdbId ? String(resolvedTmdbId) : null);
      if (resolvedImdbId) setImdbId(resolvedImdbId);

      const streamJson: StreamResponse = {
        imdbId: resolvedImdbId || "",
        url: "",
        type: "hls",
        provider: "Frontend",
        movie: {
          title:
            omdbData?.Title && omdbData.Title !== "N/A"
              ? omdbData.Title
              : resolvedTmdbId
              ? `TMDB: ${resolvedTmdbId}`
              : `IMDb: ${id}`,
          year: omdbData?.Year && omdbData.Year !== "N/A" ? omdbData.Year : "",
          poster:
            omdbData?.Poster && omdbData.Poster !== "N/A"
              ? omdbData.Poster
              : null,
          backdrop: omdbData?.Backdrop || null,
          logo: omdbData?.Logo || null,
          rating:
            omdbData?.imdbRating && omdbData.imdbRating !== "N/A"
              ? omdbData.imdbRating
              : "",
          overview:
            omdbData?.Plot && omdbData.Plot !== "N/A" ? omdbData.Plot : "",
          genre:
            omdbData?.Genre && omdbData.Genre !== "N/A"
              ? omdbData.Genre
              : undefined,
          director:
            omdbData?.Director && omdbData.Director !== "N/A"
              ? omdbData.Director
              : undefined,
          writer:
            omdbData?.Writer && omdbData.Writer !== "N/A"
              ? omdbData.Writer
              : undefined,
          actors:
            omdbData?.Actors && omdbData.Actors !== "N/A"
              ? omdbData.Actors
              : undefined,
          runtime:
            omdbData?.Runtime && omdbData.Runtime !== "N/A"
              ? omdbData.Runtime
              : undefined,
          released:
            omdbData?.Released && omdbData.Released !== "N/A"
              ? omdbData.Released
              : undefined,
          language:
            omdbData?.Language && omdbData.Language !== "N/A"
              ? omdbData.Language
              : undefined,
          type: omdbData?.Type,
          totalSeasons: omdbData?.totalSeasons,
        },
        playerUrl: resolvedImdbId ? `https://slast430did.com/play/${resolvedImdbId}` : "",
        playerSource: "Gemma",
      };

      setStreamData(streamJson);
      setSelectedServerId(getPreferredThirdPartyServer(Boolean(resolvedTmdbId)));
      return true;
    } catch {
      setError("Failed to fetch movie details. Please try again.");
      triggerShake();
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId && !autoPlayFired.current) {
      autoPlayFired.current = true;
      setImdbId(initialId);
      handleSearch(initialId).then((success) => {
        if (success) {
          setIsPlaying(true);
        }
        setIsInitialLoading(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId]);

  useEffect(() => {
    if (
      streamData?.movie?.type === "series" &&
      selectedSeason &&
      (tmdbId || streamData?.imdbId)
    ) {
      const idParam = tmdbId ? `id=${tmdbId}` : `imdbId=${streamData.imdbId}`;
      fetch(`/api/tmdb-season?${idParam}&season=${selectedSeason}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.episodes) {
            setEpisodeCount(data.episodes);
          } else {
            setEpisodeCount(50); // Fallback
          }
        })
        .catch(() => setEpisodeCount(50));
    }
  }, [tmdbId, streamData?.imdbId, selectedSeason, streamData?.movie?.type]);

  useEffect(() => {
    if (isPlaying && playerRef.current && window.innerWidth < 768) {
      setTimeout(() => {
        playerRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 300);
    }
  }, [isPlaying]);

  const baseExternalPlayerUrl =
    selectedPlayerUrl || (streamData ? streamData.playerUrl : "");
  const externalPlayerUrl = baseExternalPlayerUrl;

  useEffect(() => {
    if (streamData?.playerUrl) setSelectedPlayerUrl("");
  }, [streamData?.playerUrl]);

  useEffect(() => {
    if (!isPlaying || !externalPlayerUrl) return;
    setIframeLoading(true);
    setIframeError(false);
    const timer = setTimeout(() => {
      setIframeLoading(false);
    }, 10000);
    return () => clearTimeout(timer);
  }, [isPlaying, selectedPlayerUrl, externalPlayerUrl, iframeReloadKey]);

  const alternatePlayerUrl = streamData?.imdbId
    ? `https://vixsrc.to/movie/${streamData.imdbId}`
    : "";

  const withThirdPartyAutoplay = (url: string) => {
    try {
      const parsed = new URL(url);
      parsed.searchParams.set("autoplay", "1");
      parsed.searchParams.set("autostart", "1");
      return parsed.toString();
    } catch {
      const separator = url.includes("?") ? "&" : "?";
      return `${url}${separator}autoplay=1&autostart=1`;
    }
  };

  const playThirdPartyServer = (serverId: string) => {
    let nextUrl = "";
    const isSeries = streamData?.movie?.type === "series" || streamData?.movie?.type === "episode";

    if (serverId === "server1" && tmdbId) {
      const historyId = streamData?.imdbId || tmdbId;
      const savedProgress = historyId
        ? getWatchProgress(
            historyId,
            isSeries ? selectedSeason : undefined,
            isSeries ? selectedEpisode : undefined
          )
        : null;
      const startAtParam =
        savedProgress?.progress &&
        savedProgress.progress > 10 &&
        (!savedProgress.duration || savedProgress.progress < savedProgress.duration - 30)
          ? `&startAt=${Math.floor(savedProgress.progress)}`
          : "";
      nextUrl = isSeries && selectedSeason && selectedEpisode
        ? `https://vidbolt.xyz/tv/${tmdbId}/${selectedSeason}/${selectedEpisode}?theme=e50914&autoPlay=true${startAtParam}`
        : `https://vidbolt.xyz/movie/${tmdbId}?theme=e50914&autoPlay=true${startAtParam}`;
    }
    if (serverId === "server2" && streamData?.imdbId) {
      nextUrl = isSeries && selectedSeason && selectedEpisode
        ? `https://vixsrc.to/tv/${streamData.imdbId}/${selectedSeason}/${selectedEpisode}`
        : `https://vixsrc.to/movie/${streamData.imdbId}`;
    }
    if (serverId === "server3" && streamData?.imdbId) {
      nextUrl = isSeries && selectedSeason && selectedEpisode
        ? `https://slast430did.com/play/${streamData.imdbId}?s=${selectedSeason}&e=${selectedEpisode}`
        : `https://slast430did.com/play/${streamData.imdbId}`;
    }

    if (!nextUrl) return;
    setSelectedPlayerUrl(serverId === "server1" || serverId === "server3" ? nextUrl : withThirdPartyAutoplay(nextUrl));
    setSelectedServerId(serverId);
    if (typeof window !== "undefined") {
      localStorage.setItem("fluxplays_preferred_server", serverId);
    }
  };

  useEffect(() => {
    const historyId = streamData?.imdbId || tmdbId;
    if (isPlaying && historyId) {
      saveWatchProgress({
        id: historyId,
        title: streamData?.movie?.title || historyId,
        poster: streamData?.movie?.poster,
        type: streamData?.movie?.type || "movie",
        season: streamData?.movie?.type === "series" ? selectedSeason : undefined,
        episode: streamData?.movie?.type === "series" ? selectedEpisode : undefined,
        progress: 0,
        duration: 0,
      });
    }
  }, [isPlaying, streamData?.imdbId, tmdbId, selectedSeason, selectedEpisode]);

  useEffect(() => {
    if (isPlaying && streamData && ["server1", "server2", "server3"].includes(selectedServerId)) {
      playThirdPartyServer(selectedServerId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, streamData, tmdbId, selectedServerId, selectedSeason, selectedEpisode]);

  useEffect(() => {
    const historyId = streamData?.imdbId || tmdbId;
    if (!isPlaying || selectedServerId !== "server1" || !historyId) return;
    let knownDuration = 0;
    let lastSavedAt = 0;

    const handleVidBoltMessage = (event: MessageEvent) => {
      if (event.origin !== "https://vidbolt.xyz") return;
      const msg = event.data;
      if (!msg || typeof msg !== "object") return;

      if (msg.type === "durationchange" && typeof msg.duration === "number" && msg.duration > 0) {
        knownDuration = msg.duration;
      }

      if (msg.type === "timeupdate" && typeof msg.time === "number" && msg.time > 0) {
        const now = Date.now();
        if (now - lastSavedAt < 5000) return;
        lastSavedAt = now;
        saveWatchProgress({
          id: historyId,
          title: streamData?.movie?.title || historyId,
          poster: streamData?.movie?.poster,
          type: streamData?.movie?.type || "movie",
          season: streamData?.movie?.type === "series" ? selectedSeason : undefined,
          episode: streamData?.movie?.type === "series" ? selectedEpisode : undefined,
          progress: msg.time,
          duration: knownDuration,
        });
      }
    };

    window.addEventListener("message", handleVidBoltMessage);
    return () => window.removeEventListener("message", handleVidBoltMessage);
  }, [isPlaying, selectedServerId, streamData?.imdbId, tmdbId, streamData?.movie?.title, streamData?.movie?.poster, streamData?.movie?.type, selectedSeason, selectedEpisode]);

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] selection:bg-[#F5C518] selection:text-black font-sans relative overflow-hidden transition-colors duration-300">
      {/* Cinematic Background Glows */}
      <div className="absolute top-0 inset-x-0 h-[500px] pointer-events-none overflow-hidden opacity-30">
        <div className="absolute -top-[200px] left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#F5C518] rounded-[100%] blur-[120px] mix-blend-screen" />
      </div>

      <AnimatePresence mode="wait">
        {isInitialLoading && (
          <motion.div
            key="loading-initial"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B0B0B]"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-[#E50914] blur-[40px] opacity-20 rounded-full"></div>
              <div className="w-16 h-16 border-4 border-white/10 border-t-[#E50914] rounded-full animate-spin relative z-10" />
            </div>
            <h2 className="text-2xl font-bold font-[family-name:var(--font-sora)] text-white mt-8 mb-2">Preparing Cinematic Stream</h2>
            <p className="text-white/60 text-xs font-mono">Loading player & metadata…</p>
          </motion.div>
        )}
        {/* ═══════════════ SEARCH / RESULT STATE ═══════════════ */}
        {!isPlaying && !streamData && !isInitialLoading && (
          <motion.main
            key="search"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, filter: "blur(10px)" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative min-h-[90vh] flex flex-col items-center justify-center pt-24 pb-16 px-4 md:px-8 max-w-[800px] mx-auto z-10"
          >
            <div className="text-center mb-10 w-full">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="inline-flex items-center justify-center bg-[#F5C518] text-black font-black text-xs px-3 py-1 mb-6 rounded uppercase tracking-wider shadow-[0_0_20px_rgba(245,197,24,0.3)]"
              >
                Pro Stream
              </motion.div>
              <h1
                className="font-bold text-[40px] sm:text-[56px] md:text-[72px] leading-[1.1] tracking-tight text-[var(--text-primary)] mb-6 transition-colors duration-300"
                style={{ fontFamily: "var(--font-sora)" }}
              >
                Watch from <span className="text-[#F5C518]">IMDb</span>
              </h1>
              <p
                className="text-lg text-[var(--text-secondary)] mb-8 max-w-xl mx-auto font-medium transition-colors duration-300"
                style={{ fontFamily: "var(--font-dm-sans)" }}
              >
                Drop the IMDb ID below to bypass ads and instantly stream in
                cinematic HD. The ultimate cinema experience, right in your
                browser.
              </p>
            </div>

            <motion.div
              animate={shake ? { x: [-10, 10, -8, 8, -5, 5, 0] } : {}}
              className="w-full max-w-2xl relative z-20"
            >
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-[#F5C518]/50 to-[#F5C518]/10 rounded-[16px] blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
                <div className="relative flex flex-col sm:flex-row gap-2 sm:gap-3 w-full bg-[var(--bg-surface)] border border-[var(--border)] rounded-[16px] overflow-hidden p-2 shadow-2xl transition-colors duration-300">
                  <div className="relative flex items-center flex-1 ml-1 sm:ml-2">
                    <Search className="w-5 h-5 sm:w-6 sm:h-6 text-[var(--text-muted)] shrink-0" />
                    <input
                      ref={inputRef}
                      type="text"
                      className="flex-1 bg-transparent border-none outline-none focus:ring-0 shadow-none px-2 sm:px-4 py-3 sm:py-4 md:py-5 font-mono text-lg sm:text-xl text-[var(--text-primary)] placeholder-[var(--text-muted)] w-full min-w-0 transition-colors duration-300"
                      placeholder="e.g. tt0111161"
                      value={imdbId}
                      onChange={(e) => {
                        setImdbId(e.target.value);
                        setError("");
                        if (!e.target.value) setStreamData(null);
                      }}
                      onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    />
                  </div>
                  <button
                    onClick={() => handleSearch()}
                    disabled={loading || !imdbId}
                    className="w-full sm:w-auto px-8 py-4 sm:py-0 sm:h-auto rounded-[12px] bg-[#F5C518] hover:bg-[#E3B514] text-black font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <span className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    ) : (
                      "Search"
                    )}
                  </button>
                </div>
              </div>
            </motion.div>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
              <span className="text-[var(--text-muted)] text-sm font-medium transition-colors duration-300">
                Try it out:
              </span>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => handleSearch(ex)}
                  className="px-4 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#F5C518] hover:bg-[#F5C518]/10 font-mono text-xs transition-all duration-300"
                >
                  {ex}
                </button>
              ))}
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="mt-8 p-4 px-6 w-full max-w-md bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm flex items-center justify-center gap-3 backdrop-blur-md font-medium"
                >
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            
          </motion.main>
        )}

        {!isPlaying && streamData && !isInitialLoading && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] pt-20 md:pt-24 pb-16 overflow-hidden"
          >
            {/* Cinematic Backdrop Header */}
            {(streamData.movie?.backdrop || streamData.movie?.poster) && (
              <div className="absolute inset-x-0 top-0 h-[440px] sm:h-[520px] pointer-events-none z-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={streamData.movie.backdrop || streamData.movie.poster || ""}
                  alt=""
                  className="w-full h-full object-cover object-center opacity-30 blur-[2px] scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg-base)]/40 via-[var(--bg-base)]/80 to-[var(--bg-base)]" />
                <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-base)] via-[var(--bg-base)]/60 to-transparent" />
              </div>
            )}

            <div className="relative z-10 px-4 md:px-8 max-w-6xl mx-auto flex flex-col">
              {/* Back Navigation */}
              <div className="flex items-center justify-between gap-4 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined" && window.history.length > 1) {
                      window.history.back();
                    } else {
                      setStreamData(null);
                      setImdbId("");
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border)] transition-colors text-xs sm:text-sm font-medium cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <span className="text-xs font-mono text-[var(--text-muted)]">
                  {streamData.imdbId}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr] gap-6 md:gap-10 items-start">
                {/* Poster */}
                <div className="w-[180px] sm:w-[220px] md:w-full mx-auto md:mx-0 shrink-0">
                  {streamData.movie?.poster ? (
                    <div className="relative w-full aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl border border-[var(--border)] bg-[var(--bg-surface)]">
                      <Image
                        src={streamData.movie.poster}
                        alt={streamData.movie.title || "Poster"}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 220px, 280px"
                        priority
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/75 backdrop-blur-md rounded-md text-[10px] font-bold uppercase tracking-wider text-white border border-white/10">
                        {streamData.movie.type === "series" ? "Series" : "Movie"}
                      </div>
                    </div>
                  ) : (
                    <div className="w-full aspect-[2/3] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center">
                      <Film className="w-14 h-14 text-[var(--text-muted)]" />
                    </div>
                  )}
                </div>

                {/* Title, Primary Actions & Details */}
                <div className="flex flex-col">
                  <h1
                    className="font-bold text-2xl sm:text-4xl lg:text-5xl text-[var(--text-primary)] mb-2 tracking-tight leading-tight"
                    style={{ fontFamily: "var(--font-sora)" }}
                  >
                    {streamData.movie?.title ?? streamData.imdbId}
                    {streamData.movie?.year && (
                      <span className="text-[var(--text-muted)] font-medium ml-3 text-xl sm:text-2xl">
                        ({streamData.movie.year})
                      </span>
                    )}
                  </h1>

                  {/* Metadata Badges */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] mb-5">
                    {streamData.movie?.rating && streamData.movie.rating !== "N/A" && (
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
                        <Star className="w-3.5 h-3.5 fill-[#F5C518] text-[#F5C518]" />
                        {streamData.movie.rating}
                      </span>
                    )}
                    {streamData.movie?.runtime && streamData.movie.runtime !== "N/A" && (
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
                        <Clock className="w-3.5 h-3.5" />
                        {streamData.movie.runtime}
                      </span>
                    )}
                    {streamData.movie?.released && streamData.movie.released !== "N/A" && (
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
                        <CalendarDays className="w-3.5 h-3.5" />
                        {streamData.movie.released}
                      </span>
                    )}
                    {streamData.movie?.genre && streamData.movie.genre !== "N/A" && (
                      <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
                        {streamData.movie.genre}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                      HD · Multi-Server
                    </span>
                  </div>

                  {/* Primary Action Row — high up for mobile & desktop */}
                  <div className="flex flex-wrap items-center gap-3 mb-6">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedServerId(getPreferredThirdPartyServer(Boolean(tmdbId)));
                        setTheaterMode(true);
                        setIsPlaying(true);
                      }}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white px-7 py-3.5 min-h-[48px] rounded-xl font-bold text-sm sm:text-base transition-colors shadow-lg shadow-[var(--accent)]/25 cursor-pointer"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      <span>
                        {streamData.movie?.type === "series"
                          ? `Stream S${selectedSeason} · E${selectedEpisode}`
                          : "Stream Now"}
                      </span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={isFav}
                      onClick={() => {
                        const favTargetId = streamData?.imdbId || tmdbId;
                      if (favTargetId) {
                        const added = toggleFavorite({
                          id: favTargetId,
                            title: streamData.movie?.title || streamData.imdbId,
                            poster: streamData.movie?.poster,
                            type: streamData.movie?.type || "movie",
                            year: streamData.movie?.year,
                            rating: streamData.movie?.rating,
                          });
                          setIsFav(added);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-2 border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] px-5 py-3.5 min-h-[48px] rounded-xl font-semibold text-sm transition-colors cursor-pointer"
                    >
                      {isFav ? (
                        <BookmarkCheck className="w-4 h-4 text-[#F5C518]" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                      <span>{isFav ? "Saved" : "Save"}</span>
                    </button>

                    <ShareButton
                      type="imdb"
                      id={streamData.imdbId || tmdbId || ""}
                      title={streamData.movie?.title || streamData.imdbId}
                      s={streamData.movie?.type === "series" ? selectedSeason : undefined}
                      e={streamData.movie?.type === "series" ? selectedEpisode : undefined}
                      poster={streamData.movie?.poster || undefined}
                      size="lg"
                      variant="solid"
                      className="!rounded-xl"
                    />
                  </div>

                  {/* Series Season/Episode Quick Picker */}
                  {streamData.movie?.type === "series" && (
                    <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] mb-6">
                      <span className="text-xs font-semibold text-[var(--text-secondary)]">
                        Episode:
                      </span>
                      <select
                        aria-label="Select season"
                        value={selectedSeason}
                        onChange={(e) => {
                          setSelectedSeason(Number(e.target.value));
                          setSelectedEpisode(1);
                        }}
                        className="bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-lg px-3 py-2 min-h-[40px] text-xs font-semibold border border-[var(--border)]"
                      >
                        {Array.from({
                          length: Number(streamData.movie.totalSeasons) || 1,
                        }).map((_, i) => (
                          <option key={i} value={i + 1}>
                            Season {i + 1}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Select episode"
                        value={selectedEpisode}
                        onChange={(e) => setSelectedEpisode(Number(e.target.value))}
                        className="bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-lg px-3 py-2 min-h-[40px] text-xs font-semibold border border-[var(--border)]"
                      >
                        {Array.from({ length: episodeCount || 24 }).map((_, i) => (
                          <option key={i} value={i + 1}>
                            Episode {i + 1}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Synopsis */}
                  {streamData.movie?.overview && streamData.movie.overview !== "N/A" && (
                    <p
                      className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-6 max-w-3xl"
                      style={{ fontFamily: "var(--font-dm-sans)" }}
                    >
                      {streamData.movie.overview}
                    </p>
                  )}

                  {/* Compact Cast & Crew */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-3xl">
                    {streamData.movie?.actors && streamData.movie.actors !== "N/A" && (
                      <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] sm:col-span-2">
                        <span className="text-[11px] font-bold tracking-wider text-[var(--accent)] uppercase block mb-1">
                          Cast
                        </span>
                        <span className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                          {streamData.movie.actors}
                        </span>
                      </div>
                    )}
                    {streamData.movie?.director && streamData.movie.director !== "N/A" && (
                      <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)]">
                        <span className="text-[11px] font-bold tracking-wider text-[var(--accent)] uppercase block mb-1">
                          Director
                        </span>
                        <span className="text-xs sm:text-sm text-[var(--text-primary)]">
                          {streamData.movie.director}
                        </span>
                      </div>
                    )}
                    {streamData.movie?.writer && streamData.movie.writer !== "N/A" && (
                      <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)]">
                        <span className="text-[11px] font-bold tracking-wider text-[var(--accent)] uppercase block mb-1">
                          Writer
                        </span>
                        <span className="text-xs sm:text-sm text-[var(--text-primary)]">
                          {streamData.movie.writer}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}


        {/* ═══════════════ WATCH PAGE (PLAYING) ═══════════════ */}
        {isPlaying && streamData && (streamData.imdbId || tmdbId) && (
          <motion.div
            key="player"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="min-h-screen min-h-[100dvh] bg-[#060608] text-white"
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            <div className="w-full relative z-10 pb-16 font-sans">
              {cinemaMode && (
                <div
                  onClick={() => setCinemaMode(false)}
                  className="fixed inset-0 z-[55] bg-black/90 backdrop-blur-sm cursor-pointer"
                  title="Click anywhere to turn lights back on"
                />
              )}

              {/* 1. Full-Screen Stage Video Player */}
              <div className="w-full mx-auto">
                <div className={`w-full relative bg-black ${cinemaMode ? "z-[60]" : ""}`}>
                  <div
                    ref={playerRef}
                    className="relative z-10 w-full h-[100dvh] bg-black overflow-hidden group/player"
                  >
                    {/* Top-Left Exit / Back Pill */}
                    <button
                      type="button"
                      onClick={() => {
                        if (window.history.length > 1) {
                          router.back();
                        } else {
                          router.push("/");
                        }
                      }}
                      aria-label="Exit fullscreen player"
                      className="absolute top-4 left-4 z-30 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/55 hover:bg-black/85 backdrop-blur-md border border-white/15 text-xs font-semibold text-white/90 hover:text-white opacity-70 hover:opacity-100 transition-all cursor-pointer fx-press"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Back</span>
                    </button>

                    {/* Right-Side Auto-Hiding Server Selector Tab & Slide-Out Drawer */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 z-30 flex items-center">
                      {!serverDrawerOpen && (
                        <button
                          type="button"
                          onClick={() => setServerDrawerOpen(true)}
                          aria-label="Open server selector"
                          className="flex items-center gap-1.5 pl-3 pr-2.5 py-2.5 rounded-l-full bg-black/60 hover:bg-black/90 backdrop-blur-md border border-r-0 border-white/15 text-xs font-bold text-white/85 hover:text-white opacity-65 hover:opacity-100 transition-all shadow-lg cursor-pointer fx-press"
                        >
                          <Server className="w-3.5 h-3.5 text-[var(--accent)]" />
                          <span>S{selectedServerId.replace("server", "")}</span>
                        </button>
                      )}
                    </div>

                    <AnimatePresence>
                      {serverDrawerOpen && (
                        <>
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setServerDrawerOpen(false)}
                            className="absolute inset-0 z-30 bg-black/35"
                          />
                          <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                            className="absolute top-1/2 -translate-y-1/2 right-3 z-40 w-64 rounded-2xl bg-[#111114]/95 backdrop-blur-xl border border-white/15 shadow-2xl p-3.5 flex flex-col gap-2"
                          >
                            <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
                              <span className="text-xs font-bold uppercase tracking-wider text-white/75 flex items-center gap-1.5">
                                <Server className="w-3.5 h-3.5 text-[var(--accent)]" />
                                Select Server
                              </span>
                              <button
                                type="button"
                                onClick={() => setServerDrawerOpen(false)}
                                aria-label="Close server selector"
                                className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {tmdbId && !adminConfig?.disabledServers?.["server1"] && (
                              <button
                                type="button"
                                onClick={() => {
                                  playThirdPartyServer("server1");
                                  setServerDrawerOpen(false);
                                }}
                                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer fx-press ${
                                  selectedServerId === "server1"
                                    ? "bg-white text-black"
                                    : "bg-white/5 hover:bg-white/15 text-white"
                                }`}
                              >
                                Server 1 · HD / Multi
                              </button>
                            )}

                            {alternatePlayerUrl && !adminConfig?.disabledServers?.["server2"] && (
                              <button
                                type="button"
                                onClick={() => {
                                  playThirdPartyServer("server2");
                                  setServerDrawerOpen(false);
                                }}
                                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer fx-press ${
                                  selectedServerId === "server2"
                                    ? "bg-white text-black"
                                    : "bg-white/5 hover:bg-white/15 text-white"
                                }`}
                              >
                                Server 2 · Backup
                              </button>
                            )}

                            {streamData?.playerUrl && !adminConfig?.disabledServers?.["server3"] && (
                              <button
                                type="button"
                                onClick={() => {
                                  playThirdPartyServer("server3");
                                  setServerDrawerOpen(false);
                                }}
                                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer fx-press ${
                                  selectedServerId === "server3"
                                    ? "bg-white text-black"
                                    : "bg-white/5 hover:bg-white/15 text-white"
                                }`}
                              >
                                Server 3 · Fast
                              </button>
                            )}
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                                          <div className="relative w-full h-full">
                        {iframeLoading && !iframeError && (
                          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/90 pointer-events-none gap-2">
                            <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-[var(--accent)] animate-spin" />
                            <span className="text-xs text-white/70 font-medium">
                              Loading player…
                            </span>
                          </div>
                        )}
                        {iframeError ? (
                          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0c0c0f] p-6 text-center gap-3">
                            <AlertTriangle className="w-8 h-8 text-[var(--accent)]" />
                            <p className="text-sm font-semibold text-white">
                              This server could not load right now
                            </p>
                            <p className="text-xs text-white/60 max-w-sm">
                              Try reloading or switching to another server below.
                            </p>
                            {iframeRetryCount < 2 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setIframeRetryCount((c) => c + 1);
                                  setIframeError(false);
                                  setIframeLoading(true);
                                  setIframeReloadKey((k) => k + 1);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold cursor-pointer"
                              >
                                <RotateCw className="w-3.5 h-3.5" />
                                <span>Retry ({2 - iframeRetryCount} left)</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <iframe
                            key={`${externalPlayerUrl}-${iframeReloadKey}`}
                            className="w-full h-full border-0"
                            src={externalPlayerUrl}
                            title="IMDb Movie Player"
                            onLoad={() => setIframeLoading(false)}
                            onError={() => {
                              setIframeLoading(false);
                              setIframeError(true);
                            }}
                            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                            {...(selectedServerId === "server3" ? { sandbox: "allow-scripts allow-same-origin allow-forms allow-presentation" } : {})}
                            referrerPolicy="strict-origin-when-cross-origin"
                          />
                        )}
                      </div>
                  </div>
                </div>
              </div>

              {/* Below-Player Controls & Extended Details */}
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-8 w-full flex flex-col gap-6 mt-5">
                {/* 2. Stream Options Container */}
                <div className="flex flex-col gap-4 bg-[#131316] p-4 sm:p-5 rounded-2xl border border-[#27272d]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-white text-base sm:text-lg font-bold">
                      Stream Options
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-pressed={isFav}
                        onClick={() => {
                          const favTargetId = streamData?.imdbId || tmdbId;
                          if (favTargetId) {
                            const added = toggleFavorite({
                              id: favTargetId,
                              title: streamData.movie?.title || streamData.imdbId,
                              poster: streamData.movie?.poster,
                              type: streamData.movie?.type || "movie",
                              year: streamData.movie?.year,
                              rating: streamData.movie?.rating,
                            });
                            setIsFav(added);
                          }
                        }}
                        aria-label={isFav ? "Remove from saved" : "Save title"}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[#1b1b20] hover:bg-[#27272d] border border-white/10 text-xs font-bold text-white/90 transition-colors cursor-pointer"
                      >
                        {isFav ? (
                          <BookmarkCheck className="w-3.5 h-3.5 text-[#F5C518]" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" />
                        )}
                        <span>{isFav ? "Saved" : "Save"}</span>
                      </button>
                      <ShareButton
                        type="imdb"
                        id={streamData.imdbId || tmdbId || ""}
                        title={streamData.movie?.title || streamData.imdbId}
                        s={streamData.movie?.type === "series" ? selectedSeason : undefined}
                        e={streamData.movie?.type === "series" ? selectedEpisode : undefined}
                        poster={streamData.movie?.poster || undefined}
                        size="sm"
                        variant="outline"
                        className="!rounded-xl min-h-[44px] px-3 bg-[#1b1b20] hover:bg-[#27272d] border-white/10"
                      />
                      <button
                        type="button"
                        onClick={() => setCinemaMode((prev) => !prev)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          cinemaMode
                            ? "bg-[#f5c518] text-black"
                            : "bg-[#1b1b20] hover:bg-[#27272d] border border-white/10 text-white/90"
                        }`}
                      >
                        {cinemaMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                        <span>{cinemaMode ? "Lights On" : "Lights Off"}</span>
                      </button>
                      {streamData.movie?.type === "series" && episodeCount > 0 && selectedEpisode < episodeCount && (
                        <button
                          type="button"
                          onClick={() => setSelectedEpisode((prev) => prev + 1)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[#1b1b20] hover:bg-[var(--accent)] border border-white/10 text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <span>Next Episode (E{selectedEpisode + 1})</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Servers Row */}
                  <div className="flex flex-col gap-2.5">
                    <span className="text-xs font-semibold text-[#a1a1aa] uppercase tracking-wider">
                      Select Server
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {tmdbId && !adminConfig?.disabledServers?.["server1"] && (
                        <button
                          type="button"
                          onClick={() => playThirdPartyServer("server1")}
                          className={`px-4 py-2 min-h-[44px] rounded-xl font-sans text-sm font-bold transition-all cursor-pointer ${selectedServerId === "server1" ? "bg-[#e50914] text-white" : "bg-[#1b1b20] border border-white/10 text-[#ffffff] hover:bg-[#27272d]"}`}
                        >
                          Server 1 · HD / Multi {selectedServerId === "server1" && "• Active"}
                        </button>
                      )}

                      {alternatePlayerUrl && !adminConfig?.disabledServers?.["server2"] && (
                        <button
                          type="button"
                          onClick={() => playThirdPartyServer("server2")}
                          className={`px-4 py-2 min-h-[44px] rounded-xl font-sans text-sm font-bold transition-all cursor-pointer ${selectedServerId === "server2" ? "bg-[#e50914] text-white" : "bg-[#1b1b20] border border-white/10 text-[#ffffff] hover:bg-[#27272d]"}`}
                        >
                          Server 2 · Backup {selectedServerId === "server2" && "• Active"}
                        </button>
                      )}

                      {streamData?.playerUrl && !adminConfig?.disabledServers?.["server3"] && (
                        <button
                          type="button"
                          onClick={() => playThirdPartyServer("server3")}
                          className={`px-4 py-2 min-h-[44px] rounded-xl font-sans text-sm font-bold transition-all cursor-pointer ${selectedServerId === "server3" ? "bg-[#e50914] text-white" : "bg-[#1b1b20] border border-white/10 text-[#ffffff] hover:bg-[#27272d]"}`}
                        >
                          Server 3 · Fast {selectedServerId === "server3" && "• Active"}
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#808080]">
                      Buffering or seeing popups? Switch between <span className="text-white/80 font-medium">Server 1</span>, <span className="text-white/80 font-medium">Server 2</span>, or <span className="text-white/80 font-medium">Server 3</span>.
                    </p>
                  </div>

                  {/* Episodes Row */}
                  {streamData.movie?.type === "series" && (
                    <div className="flex flex-col gap-2 mt-2 pt-4 border-t border-[#333333]">
                      <span className="text-sm font-semibold text-[#808080]">
                        Episodes
                      </span>
                      <div className="flex flex-wrap gap-3 items-center">
                        <select
                          value={selectedSeason}
                          onChange={(e) => {
                            setSelectedSeason(Number(e.target.value));
                            setSelectedEpisode(1);
                          }}
                          className="bg-[#2f2f2f] text-white rounded-[4px] px-3 py-2 outline-none font-sans text-sm border border-[#333333] focus:border-[#e50914] transition-colors"
                        >
                          {Array.from({
                            length: Number(streamData.movie.totalSeasons) || 1,
                          }).map((_, i) => (
                            <option key={i} value={i + 1}>
                              Season {i + 1}
                            </option>
                          ))}
                        </select>
                        <select
                          value={selectedEpisode}
                          onChange={(e) =>
                            setSelectedEpisode(Number(e.target.value))
                          }
                          className="bg-[#2f2f2f] text-white rounded-[4px] px-3 py-2 outline-none font-sans text-sm border border-[#333333] focus:border-[#e50914] transition-colors"
                        >
                          {Array.from({ length: episodeCount || 50 }).map(
                            (_, i) => (
                              <option key={i} value={i + 1}>
                                Episode {i + 1}
                              </option>
                            ),
                          )}
                        </select>
                        <button
                          onClick={() => playThirdPartyServer(selectedServerId)}
                          className="px-6 py-2 rounded-[4px] bg-[#e50914] text-white font-bold text-sm hover:bg-[#b20710] transition"
                        >
                          Play Episode
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Details Section */}
                <div className="flex flex-col lg:flex-row gap-10 mt-6">
                  {/* Left Column (Title & Plot) */}
                  <div className="w-full lg:w-2/3 flex flex-col gap-5">
                    <div>
                      <div className="mb-2 inline-flex items-center gap-2 rounded-[2px] bg-[#e50914] px-1.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-white">
                        {streamData.movie?.type === "series"
                          ? "Series"
                          : "Film"}
                      </div>
                      <h1 className="text-3xl md:text-5xl font-bold text-white tracking-tight leading-tight mb-3 font-[family-name:var(--font-sora)]">
                        {streamData.movie?.title ?? streamData.imdbId}
                      </h1>
                      <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-[#a8a8a8]">
                        {streamData.movie?.year && (
                          <span>{streamData.movie.year}</span>
                        )}
                        {streamData.movie?.rating && (
                          <span className="px-1.5 py-0.5 border border-[#333333] text-xs font-bold text-[#a8a8a8] uppercase rounded-sm">
                            {streamData.movie.rating}/10
                          </span>
                        )}
                        {streamData.movie?.totalSeasons && (
                          <span>{streamData.movie.totalSeasons} Seasons</span>
                        )}
                        {streamData.movie?.runtime && (
                          <span>{streamData.movie.runtime}</span>
                        )}
                        <span className="px-1.5 py-0.5 border border-[#333333] text-xs font-bold text-[#a8a8a8] uppercase rounded-[2px]">
                          HD
                        </span>
                      </div>
                    </div>

                    {streamData.movie?.overview && (
                      <p className="text-[15px] text-[#ffffff] leading-relaxed font-sans mt-2 mb-4">
                        {streamData.movie.overview}
                      </p>
                    )}
                  </div>

                  {/* Right Column (Cast & Metadata) */}
                  <div className="w-full lg:w-1/3 flex flex-col gap-5">
                    <div className="flex flex-col gap-3 text-[14px] font-sans border-t border-[#333333] pt-4">
                      {streamData.movie?.actors && (
                        <div>
                          <span className="text-[#808080]">Cast: </span>
                          <span className="text-white">
                            {streamData.movie.actors}
                          </span>
                        </div>
                      )}
                      {streamData.movie?.director && (
                        <div>
                          <span className="text-[#808080]">Director: </span>
                          <span className="text-white">
                            {streamData.movie.director}
                          </span>
                        </div>
                      )}
                      {streamData.movie?.writer && (
                        <div>
                          <span className="text-[#808080]">Writer: </span>
                          <span className="text-white">
                            {streamData.movie.writer}
                          </span>
                        </div>
                      )}
                      {streamData.movie?.genre && (
                        <div>
                          <span className="text-[#808080]">Genres: </span>
                          <span className="text-white">
                            {streamData.movie.genre}
                          </span>
                        </div>
                      )}
                      {streamData.movie?.language && (
                        <div>
                          <span className="text-[#808080]">Language: </span>
                          <span className="text-white">
                            {streamData.movie.language}
                          </span>
                        </div>
                      )}

                      <div className="mt-4 pt-4 border-t border-[#333333] flex gap-3">
                        <div className="inline-flex px-2 py-1 bg-[#141414] rounded-[4px] font-mono text-[10px] text-[#a8a8a8] border border-[#2f2f2f]">
                          IMDb: {streamData.imdbId}
                        </div>
                        {tmdbId && (
                          <div className="inline-flex px-2 py-1 bg-[#141414] rounded-[4px] font-mono text-[10px] text-[#a8a8a8] border border-[#2f2f2f]">
                            TMDB: {tmdbId}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {streamData && streamData.movie && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Movie",
              name: streamData.movie.title,
              description: streamData.movie.overview || `Watch ${streamData.movie.title} online free in full HD on FluxPlays.`,
              image: streamData.movie.poster || "https://fluxplays.live/og-image.png",
              dateCreated: streamData.movie.year || undefined,
              aggregateRating: streamData.movie.rating && streamData.movie.rating !== "N/A" ? {
                "@type": "AggregateRating",
                ratingValue: streamData.movie.rating,
                bestRating: "10",
                worstRating: "1",
                ratingCount: "128"
              } : undefined
            })
          }}
        />
      )}
    </div>
  );
}
