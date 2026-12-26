"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import {
  Play,
  Download,
  Sparkles,
  ShieldCheck,
  Zap,
  Tv,
  ArrowLeft,
  AlertTriangle,
  ExternalLink,
  Smartphone,
  Globe,
} from "lucide-react";
import {
  buildFluxPlayerDeepLink,
  isValidWatchType,
  type WatchPlatformType,
} from "@/lib/watchLinks";
import { ShareButton } from "@/components/ShareModal";

export interface WatchLandingClientProps {
  type?: string;
  id?: string;
  title?: string;
  seriesId?: string;
  s?: string;
  e?: string;
  eptitle?: string;
}

const PLATFORM_THEME: Record<
  WatchPlatformType,
  {
    label: string;
    glow: string;
    badgeBg: string;
    badgeText: string;
    ring: string;
  }
> = {
  netflix: {
    label: "Netflix Original & Catalog",
    glow: "rgba(229, 9, 20, 0.35)",
    badgeBg: "bg-[#E50914]/15 border-[#E50914]/40",
    badgeText: "text-[#ff4d58]",
    ring: "from-[#E50914] via-[#ff5a4e] to-[#e63b2e]",
  },
  prime: {
    label: "Prime Video Catalog",
    glow: "rgba(0, 168, 225, 0.35)",
    badgeBg: "bg-[#00A8E1]/15 border-[#00A8E1]/40",
    badgeText: "text-[#38bdf8]",
    ring: "from-[#00A8E1] via-[#38bdf8] to-[#6366f1]",
  },
  imdb: {
    label: "IMDb & Newly Released Theater",
    glow: "rgba(245, 197, 24, 0.3)",
    badgeBg: "bg-[#F5C518]/15 border-[#F5C518]/40",
    badgeText: "text-[#F5C518]",
    ring: "from-[#F5C518] via-[#fb923c] to-[#e63b2e]",
  },
};

export default function WatchLandingClient({
  type,
  id,
  title,
  seriesId,
  s,
  e,
  eptitle,
}: WatchLandingClientProps) {
  const validType = isValidWatchType(type) ? type : null;
  const cleanId = id?.trim() || "";
  const cleanTitle = title?.trim() || (cleanId ? `Title ${cleanId}` : "FluxPlayer Stream");
  const isValid = Boolean(validType && cleanId);

  const deepLink = useMemo(() => {
    if (!validType || !cleanId) return "";
    return buildFluxPlayerDeepLink({
      type: validType,
      id: cleanId,
      title: cleanTitle,
      seriesId,
      s,
      e,
      eptitle,
    });
  }, [validType, cleanId, cleanTitle, seriesId, s, e, eptitle]);

  const [launchPhase, setLaunchPhase] = useState<"launching" | "fallback">("launching");
  const autoLaunchedRef = useRef(false);

  const webWatchHref = useMemo(() => {
    if (!validType || !cleanId) return "/";
    if (validType === "imdb") {
      const epQuery = s && e ? `&s=${encodeURIComponent(s)}&e=${encodeURIComponent(e)}` : "";
      return `/imdb-movie-stream-player?id=${encodeURIComponent(cleanId)}${epQuery}&autoplay=1`;
    }
    if (validType === "netflix") {
      return `/netflix-mirror?id=${encodeURIComponent(seriesId || cleanId)}`;
    }
    return `/movie-search?q=${encodeURIComponent(cleanTitle)}`;
  }, [validType, cleanId, cleanTitle, seriesId, s, e]);

  useEffect(() => {
    if (!isValid || !deepLink || autoLaunchedRef.current) return;
    autoLaunchedRef.current = true;

    // Attempt automatic deep link launch on page load
    const launchTimer = setTimeout(() => {
      try {
        window.location.href = deepLink;
      } catch {
        // Ignore browser protocol block errors
      }
    }, 120);

    // After 1.5s, if user is still on the page, highlight Download FluxPlayer App
    const fallbackTimer = setTimeout(() => {
      setLaunchPhase("fallback");
    }, 1500);

    return () => {
      clearTimeout(launchTimer);
      clearTimeout(fallbackTimer);
    };
  }, [isValid, deepLink]);

  // 3D Perspective Tilt Motion Values
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 180, damping: 22, mass: 0.6 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [9, -9]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-9, 9]), springConfig);
  const glareX = useSpring(useTransform(mouseX, [-0.5, 0.5], [15, 85]), springConfig);
  const glareY = useSpring(useTransform(mouseY, [-0.5, 0.5], [15, 85]), springConfig);
  const glareBg = useTransform(
    [glareX, glareY],
    ([gx, gy]) =>
      `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.14), transparent 55%)`
  );

  const handlePointerMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (ev.pointerType === "touch") return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (ev.clientX - rect.left) / rect.width - 0.5;
    const ny = (ev.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const theme = validType ? PLATFORM_THEME[validType] : PLATFORM_THEME.imdb;

  return (
    <main className="relative min-h-[100dvh] w-full bg-[#060609] text-white overflow-hidden flex flex-col items-center justify-center px-4 py-10 sm:py-16 selection:bg-[#e63b2e]/40">
      {/* Volumetric Ambient Aurora Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={{
            x: [0, 45, -30, 0],
            y: [0, -35, 25, 0],
            scale: [1, 1.12, 0.96, 1],
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-32 -left-28 w-[420px] h-[420px] sm:w-[560px] sm:h-[560px] rounded-full blur-[120px] opacity-55"
          style={{ background: theme.glow }}
        />
        <motion.div
          animate={{
            x: [0, -40, 35, 0],
            y: [0, 40, -25, 0],
            scale: [1, 0.94, 1.1, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-36 -right-24 w-[400px] h-[400px] sm:w-[540px] sm:h-[540px] rounded-full bg-[#e63b2e]/25 blur-[130px] opacity-60"
        />
        {/* Subtle Depth Grid */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse at center, black 35%, transparent 80%)",
          }}
        />
      </div>

      {/* Top Subtle Brand Pill */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 mb-6"
      >
        <Link
          href="/"
          prefetch={false}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 backdrop-blur-xl text-xs font-medium text-white/80 hover:text-white transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-[#e63b2e] animate-pulse" />
          <span className="font-[family-name:var(--font-sora)] font-bold tracking-tight">
            Flux<span className="text-[#e63b2e]">Plays</span>
          </span>
          <span className="text-white/40">•</span>
          <span>Instant Deep-Link Player</span>
        </Link>
      </motion.div>

      {/* 3D Perspective Stage */}
      <div
        className="relative z-10 w-full max-w-xl"
        style={{ perspective: "1400px" }}
      >
        <motion.div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          initial={{ opacity: 0, y: 32, scale: 0.94, rotateX: 10 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
          style={{
            rotateX,
            rotateY,
            transformStyle: "preserve-3d",
          }}
          className="relative rounded-3xl p-[1px] bg-gradient-to-br from-white/25 via-white/10 to-white/5 shadow-[0_32px_100px_rgba(0,0,0,0.85)]"
        >
          {/* Inner Glassmorphic Card */}
          <div className="relative rounded-[23px] bg-[#0e0e14]/90 backdrop-blur-2xl p-6 sm:p-9 overflow-hidden">
            {/* Dynamic Pointer Specular Glare */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[23px]"
              style={{ background: glareBg }}
            />

            {!isValid ? (
              /* Invalid / Missing Params State */
              <div className="relative z-10 text-center space-y-6 py-4">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center"
                >
                  <AlertTriangle className="w-8 h-8 text-amber-400" />
                </motion.div>

                <div className="space-y-2">
                  <h1 className="font-[family-name:var(--font-sora)] font-bold text-2xl sm:text-3xl text-white">
                    Invalid or Missing Watch Link
                  </h1>
                  <p className="font-[family-name:var(--font-dm-sans)] text-sm sm:text-base text-white/70 max-w-md mx-auto">
                    This FluxPlayer link is missing a valid platform type or title ID. Download FluxPlayer or browse thousands of movies and series on FluxPlays.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Link
                    href="/android"
                    prefetch={false}
                    className="flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[50px] rounded-xl bg-gradient-to-r from-[#e63b2e] to-[#ff4f42] text-white font-bold text-sm shadow-lg shadow-[#e63b2e]/30 hover:scale-[1.02] transition-transform"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download FluxPlayer App</span>
                  </Link>
                  <Link
                    href="/"
                    prefetch={false}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[50px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Browse FluxPlays</span>
                  </Link>
                </div>
              </div>
            ) : (
              /* Valid Deep-Link Landing Card */
              <div className="relative z-10 space-y-6" style={{ transform: "translateZ(24px)" }}>
                {/* Top Status & Platform Row */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${theme.badgeBg} ${theme.badgeText}`}
                  >
                    <Tv className="w-3.5 h-3.5" />
                    <span>{theme.label}</span>
                  </span>

                  {/* Auto-Launch Status Indicator */}
                  <AnimatePresence mode="wait">
                    {launchPhase === "launching" ? (
                      <motion.div
                        key="launching"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-medium"
                      >
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                        </span>
                        <span>Launching FluxPlayer...</span>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="fallback"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white/75 text-xs font-medium"
                      >
                        <Smartphone className="w-3.5 h-3.5 text-[#ff5a4e]" />
                        <span>Ready in App</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Title & Episode Details */}
                <div className="space-y-3">
                  {(s || e || eptitle) && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/[0.07] border border-white/10 text-xs font-mono text-white/85"
                    >
                      {s && e && (
                        <span className="font-bold text-[#ff5a4e]">
                          S{s} · E{e}
                        </span>
                      )}
                      {eptitle && (
                        <>
                          {s && e && <span className="text-white/30">|</span>}
                          <span className="truncate max-w-[260px] sm:max-w-[340px]">
                            {eptitle}
                          </span>
                        </>
                      )}
                    </motion.div>
                  )}

                  <motion.h1
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12, type: "spring", stiffness: 220, damping: 22 }}
                    className="font-[family-name:var(--font-sora)] font-extrabold text-3xl sm:text-4xl tracking-tight leading-[1.12] bg-gradient-to-br from-white via-white to-white/70 bg-clip-text text-transparent"
                  >
                    {cleanTitle}
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.18 }}
                    className="font-[family-name:var(--font-dm-sans)] text-sm sm:text-base text-white/80 leading-relaxed"
                  >
                    Watch FREE on FluxPlayer — No Ads, No Login, Netflix, Prime Video &amp; Newly Released Theater Movies
                  </motion.p>
                </div>

                {/* Feature Pills */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.24 }}
                  className="flex flex-wrap gap-2"
                >
                  {[
                    { icon: ShieldCheck, text: "No Ads" },
                    { icon: Zap, text: "No Login" },
                    { icon: Sparkles, text: "HD Playback" },
                  ].map(({ icon: Icon, text }) => (
                    <span
                      key={text}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-medium text-white/75"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#e63b2e]" />
                      {text}
                    </span>
                  ))}
                </motion.div>

                {/* Primary & Secondary Action Buttons */}
                <div className="space-y-3 pt-1">
                  <motion.a
                    href={deepLink}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 360, damping: 22 }}
                    className={`group relative w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 min-h-[54px] rounded-2xl bg-gradient-to-r ${theme.ring} text-white font-[family-name:var(--font-sora)] font-bold text-base shadow-[0_14px_40px_rgba(230,59,46,0.35)] overflow-hidden`}
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                    <Play className="w-5 h-5 fill-current" />
                    <span>Open in FluxPlayer App</span>
                  </motion.a>

                  <Link
                    href="/android"
                    prefetch={false}
                    className={`w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[50px] rounded-2xl border font-semibold text-sm transition-all hover:scale-[1.02] ${
                      launchPhase === "fallback"
                        ? "bg-white text-black border-white hover:bg-white/90 shadow-xl animate-pulse"
                        : "bg-white/[0.08] hover:bg-white/[0.14] border-white/15 text-white"
                    }`}
                  >
                    <Download className="w-4 h-4" />
                    <span>Download FluxPlayer App</span>
                  </Link>

                  <Link
                    href={webWatchHref}
                    prefetch={false}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-2xl bg-white/[0.05] hover:bg-white/[0.11] border border-white/10 text-white/90 hover:text-white font-semibold text-sm transition-colors"
                  >
                    <Globe className="w-4 h-4 text-[#e63b2e]" />
                    <span>
                      {validType === "prime" ? "Search on Website" : "Watch on Website (Browser)"}
                    </span>
                  </Link>
                </div>

                {/* Bottom Footer Row inside Card */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                  <Link
                    href="/"
                    prefetch={false}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-white/60 hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Explore FluxPlays.live</span>
                  </Link>

                  <ShareButton
                    type={validType!}
                    id={cleanId}
                    title={cleanTitle}
                    seriesId={seriesId}
                    s={s}
                    e={e}
                    eptitle={eptitle}
                    size="sm"
                    variant="outline"
                    label="Share"
                  />
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </main>
  );
}
