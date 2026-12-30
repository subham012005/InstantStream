import Script from "next/script";
import Image from "next/image";
import {
  Film, Code, Search, ArrowRight, PlaySquare, Clapperboard, MonitorPlay, Link2, Sparkles, Star, Zap, RefreshCw, Smartphone, Download, Send, Play, Wrench
} from "lucide-react";
import FeaturedHero from "@/components/FeaturedHero";
import Link from "next/link";
import { LandingPageStats } from "@/components/LandingPageStats";
import QuickAccessButtons from "@/components/QuickAccessButtons";
import AndroidAppBanner from "@/components/AndroidAppBanner";
import TrendingCarousels from "@/components/TrendingCarousels";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "FluxPlays – Watch Movies Free Online | IMDb Player Free & Stream Player",
  description: "Watch movies online free using IMDb ID, browse 500K+ titles, or stream any direct URL. FluxPlays is the ultimate IMDb movie viewer and progressive stream player.",
  keywords: [
    "fluxplays", "fluxplays.live", "flux plays", "imdb player", "imdbplayer", "imdb player free", "watch movies using imdb id", "imdb movie viewer", "pantyflix", "pantyflix alternative", "flyflix", "flyflix alternative", "redflix", "progressive video streaming", "stream movies free online"
  ],
  alternates: {
    canonical: "https://fluxplays.live",
  },
};

export default function Home() {
  return (
    <>
      <main className="relative min-h-screen bg-[var(--bg-base)]">
        {/* Subtle ambient hero tint wash at the top of the page */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[75vh] transition-colors duration-[600ms] ease-in-out"
          style={{
            background: "linear-gradient(180deg, var(--home-hero-chrome-bg) 0%, transparent 100%)",
          }}
        />

        {/* SECTION 1: FULL-BLEED FEATURED HERO */}
        <FeaturedHero />

        {/* MOBILE CATEGORY PILLS (BELOW HERO) */}
        <div className="lg:hidden w-full px-4 pt-3 pb-1 overflow-x-auto scrollbar-hide">
          <div className="flex items-center gap-2 w-max">
            <Link
              href="/movie-search?type=movie"
              prefetch={false}
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-primary)] whitespace-nowrap fx-press"
            >
              Movies
            </Link>
            <Link
              href="/movie-search?type=series"
              prefetch={false}
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-primary)] whitespace-nowrap fx-press"
            >
              TV Shows
            </Link>
            <Link
              href="/tools"
              prefetch={false}
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-primary)] whitespace-nowrap fx-press"
            >
              Tools &amp; Players
            </Link>
            <Link
              href="/android"
              prefetch={false}
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--accent)]/15 border border-[var(--accent)]/30 text-[var(--accent)] whitespace-nowrap fx-press"
            >
              Android App
            </Link>
          </div>
        </div>

        {/* SECTION: DISCOVERY COLLECTIONS + CONTINUE WATCHING BELOW FIRST ROW */}
        <TrendingCarousels />

        {/* MOBILE / APP BANNER (COMPACT & DISMISSIBLE) */}
        <AndroidAppBanner />

        {/* PLATFORM SHORTCUTS & DOWNLOADS */}
        <QuickAccessButtons />

        {/* SECTION 2: PICK YOUR INTENT */}
        <section className="py-24 px-4 md:px-8 max-w-[1200px] mx-auto">
          {/* Section header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] mb-5">
              <Sparkles className="w-3 h-3 text-[var(--accent)]" />
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-[var(--text-muted)] tracking-widest uppercase">Pick Your Intent</span>
            </div>
            <h2 className="font-[family-name:var(--font-sora)] font-bold text-[clamp(28px,4vw,42px)] text-[var(--text-primary)] leading-tight">
              Every way to stream,{" "}
              <span className="text-[var(--accent)]">covered.</span>
            </h2>
            <p className="font-[family-name:var(--font-dm-sans)] text-[var(--text-secondary)] text-[16px] mt-3 max-w-md mx-auto">
              Three powerful modes — one seamless experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* ───── Card 1 — Find a Movie ───── */}
            <Link
              href="/movie-search"
              prefetch={false}
              className="group relative bg-[var(--bg-surface)] border border-[var(--border)] rounded-[20px] flex flex-col overflow-hidden transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_28px_70px_rgba(168,85,247,0.2)] hover:border-purple-500/50 cursor-pointer"
            >
              {/* Top accent bar */}
              <div className="absolute top-0 left-0 right-0 h-[2px] z-10 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              {/* Background texture image */}
              <div className="absolute inset-0 z-0">
                <Image
                  src="/card-movie-bg.png"
                  alt=""
                  fill
                  sizes="(max-width:768px) 100vw, 33vw"
                  className="object-cover opacity-20 group-hover:opacity-30 transition-opacity duration-700 scale-105 group-hover:scale-100"
                  priority={false}
                />
                {/* Dark gradient overlay so text stays legible */}
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--bg-surface)] via-[var(--bg-surface)]/90 to-purple-950/20" />
              </div>

              {/* Glow orb (hover-only) */}
              <div className="absolute -bottom-10 -right-10 z-0 w-44 h-44 rounded-full bg-purple-500/10 blur-[50px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              {/* Content */}
              <div className="relative z-10 p-8 flex flex-col flex-1">
                {/* Badge */}
                <div className="self-start mb-5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20">
                  <Star className="w-2.5 h-2.5 text-purple-400" />
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-purple-400 tracking-wider uppercase">500K+ Titles</span>
                </div>

                {/* Icon */}
                <div className="w-14 h-14 rounded-[14px] bg-gradient-to-br from-purple-500/25 to-purple-700/10 border border-purple-500/25 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_rgba(168,85,247,0.15)]">
                  <Clapperboard className="w-6 h-6 text-purple-400" />
                </div>

                <h3 className="font-[family-name:var(--font-sora)] font-bold text-[20px] text-[var(--text-primary)] mb-3 group-hover:text-white transition-colors">
                  Find a Movie
                </h3>
                <p className="font-[family-name:var(--font-dm-sans)] text-[var(--text-secondary)] text-[14px] leading-relaxed flex-1">
                  Browse half a million titles. Search by name, genre or year — then stream instantly in your browser.
                </p>

                {/* Feature pills */}
                <div className="flex flex-wrap gap-2 mt-5 mb-6">
                  {['Search', 'Filter', 'Instant Play'].map(tag => (
                    <span key={tag} className="px-2.5 py-1 rounded-full bg-[var(--bg-elevated)]/80 border border-purple-500/15 text-[11px] text-[var(--text-muted)] font-[family-name:var(--font-dm-sans)]">{tag}</span>
                  ))}
                </div>

                {/* CTA */}
                <div className="flex items-center gap-2 text-purple-400 font-semibold text-[14px] font-[family-name:var(--font-sora)] group-hover:gap-3 transition-all duration-300">
                  Browse Movies
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>

            {/* ───── Card 2 — IMDb Player (featured / center) ───── */}
            <Link
              href="/imdb-movie-stream-player"
              prefetch={false}
              className="group relative bg-[var(--bg-surface)] border border-[rgba(245,197,24,0.25)] rounded-[20px] flex flex-col overflow-hidden transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_28px_70px_rgba(245,197,24,0.18)] hover:border-[rgba(245,197,24,0.6)] cursor-pointer md:scale-[1.04]"
            >
              {/* Top accent bar — always visible for featured card */}
              <div className="absolute top-0 left-0 right-0 h-[2px] z-10 bg-gradient-to-r from-transparent via-[#f5c518] to-transparent opacity-70 group-hover:opacity-100 transition-opacity duration-500" />

              {/* Background texture image */}
              <div className="absolute inset-0 z-0">
                <Image
                  src="/card-imdb-bg.png"
                  alt=""
                  fill
                  sizes="(max-width:768px) 100vw, 33vw"
                  className="object-cover opacity-25 group-hover:opacity-35 transition-opacity duration-700 scale-105 group-hover:scale-100"
                  priority={false}
                />
                {/* Warm dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--bg-surface)] via-[var(--bg-surface)]/88 to-amber-950/25" />
              </div>

              {/* Ambient glow orbs */}
              <div className="absolute -bottom-8 -right-8 z-0 w-52 h-52 rounded-full bg-[#f5c518]/10 blur-[60px] pointer-events-none" />
              <div className="absolute -top-10 -left-10 z-0 w-36 h-36 rounded-full bg-[#f5c518]/6 blur-[45px] pointer-events-none" />

              {/* Content */}
              <div className="relative z-10 p-8 flex flex-col flex-1">
                {/* "Most Popular" badge */}
                <div className="self-start mb-5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f5c518]/15 border border-[#f5c518]/30">
                  <Zap className="w-2.5 h-2.5 text-[#f5c518]" />
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#f5c518] tracking-wider uppercase">Most Popular</span>
                </div>

                {/* Icon */}
                <div className="w-14 h-14 rounded-[14px] bg-[#f5c518] border border-[#f5c518]/30 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-[0_0_24px_rgba(245,197,24,0.4)]">
                  <span className="font-black text-[18px] text-black leading-none tracking-tight">IMDb</span>
                </div>

                <h3 className="font-[family-name:var(--font-sora)] font-bold text-[20px] text-[var(--text-primary)] mb-3 group-hover:text-white transition-colors">
                  IMDb Player
                </h3>
                <p className="font-[family-name:var(--font-dm-sans)] text-[var(--text-secondary)] text-[14px] leading-relaxed flex-1">
                  Paste any IMDb ID like <code className="text-[#f5c518] bg-[#f5c518]/10 px-1.5 py-0.5 rounded text-[12px] font-mono">tt0111161</code> and watch in full Cinema Mode.
                </p>

                {/* Feature pills */}
                <div className="flex flex-wrap gap-2 mt-5 mb-6">
                  {['IMDb ID', 'Cinema Mode', '4K Ready'].map(tag => (
                    <span key={tag} className="px-2.5 py-1 rounded-full bg-[#f5c518]/8 border border-[#f5c518]/20 text-[11px] text-[#f5c518]/80 font-[family-name:var(--font-dm-sans)]">{tag}</span>
                  ))}
                </div>

                {/* CTA */}
                <div className="flex items-center gap-2 text-[#f5c518] font-semibold text-[14px] font-[family-name:var(--font-sora)] group-hover:gap-3 transition-all duration-300">
                  Try IMDb Player
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>

            {/* ───── Card 3 — IMDb → TMDB Converter ───── */}
            <Link
              href="/tools/imdb-tmdb-converter"
              prefetch={false}
              className="group relative bg-[var(--bg-surface)] border border-[var(--border)] rounded-[20px] flex flex-col overflow-hidden transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_28px_70px_rgba(34,211,238,0.15)] hover:border-cyan-500/40 cursor-pointer"
            >
              {/* Top accent bar */}
              <div className="absolute top-0 left-0 right-0 h-[2px] z-10 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              {/* Background texture image */}
              <div className="absolute inset-0 z-0">
                <Image
                  src="/card-tmdb-bg.png"
                  alt=""
                  fill
                  sizes="(max-width:768px) 100vw, 33vw"
                  className="object-cover opacity-18 group-hover:opacity-28 transition-opacity duration-700 scale-105 group-hover:scale-100"
                  priority={false}
                />
                {/* Cool teal dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--bg-surface)] via-[var(--bg-surface)]/90 to-cyan-950/20" />
              </div>

              {/* Glow orb */}
              <div className="absolute -bottom-10 -right-10 z-0 w-44 h-44 rounded-full bg-cyan-500/8 blur-[50px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="absolute -top-6 -left-6 z-0 w-28 h-28 rounded-full bg-teal-500/5 blur-[35px] pointer-events-none" />

              {/* Content */}
              <div className="relative z-10 p-8 flex flex-col flex-1">
                {/* Badge */}
                <div className="self-start mb-5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20">
                  <RefreshCw className="w-2.5 h-2.5 text-cyan-400" />
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-cyan-400 tracking-wider uppercase">Free Tool</span>
                </div>

                {/* Icon — shows a conversion arrow between two ID styles */}
                <div className="w-14 h-14 rounded-[14px] bg-gradient-to-br from-cyan-500/20 to-teal-600/10 border border-cyan-500/20 flex flex-col items-center justify-center gap-1 mb-6 group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_rgba(34,211,238,0.12)]">
                  <span className="font-black text-[8px] px-1 py-[2px] rounded-sm bg-[#f5c518] text-black leading-none">IMDb</span>
                  <RefreshCw className="w-3 h-3 text-cyan-400 group-hover:rotate-180 transition-transform duration-500" />
                  <span className="font-black text-[9px] text-cyan-400 font-mono leading-none">TMDB</span>
                </div>

                <h3 className="font-[family-name:var(--font-sora)] font-bold text-[20px] text-[var(--text-primary)] mb-3 group-hover:text-white transition-colors">
                  IMDb → TMDB ID
                </h3>
                <p className="font-[family-name:var(--font-dm-sans)] text-[var(--text-secondary)] text-[14px] leading-relaxed flex-1">
                  Paste an IMDb ID like <code className="text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded text-[12px] font-mono">tt0111161</code> and instantly get the matching TMDB ID.
                </p>

                {/* Feature pills */}
                <div className="flex flex-wrap gap-2 mt-5 mb-6">
                  {['IMDb ID', 'TMDB ID', 'Instant'].map(tag => (
                    <span key={tag} className="px-2.5 py-1 rounded-full bg-cyan-500/8 border border-cyan-500/20 text-[11px] text-cyan-400/80 font-[family-name:var(--font-dm-sans)]">{tag}</span>
                  ))}
                </div>

                {/* CTA */}
                <div className="flex items-center gap-2 text-cyan-400 font-semibold text-[14px] font-[family-name:var(--font-sora)] group-hover:gap-3 transition-all duration-300">
                  Convert ID
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>

          </div>
        </section>

        {/* SECTION 3: TOOLS (Clean 3-column utility cards) */}
        <section className="py-16 px-4 md:px-8 max-w-[1320px] mx-auto border-t border-[var(--border-subtle)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-muted)] block mb-2">
                A little more useful
              </span>
              <h2 className="font-[family-name:var(--font-sora)] font-bold text-2xl sm:text-3xl text-[var(--text-primary)] tracking-tight">
                Your links. Your tools.
              </h2>
              <p className="font-[family-name:var(--font-dm-sans)] text-sm text-[var(--text-secondary)] mt-1.5">
                Keep the utilities you need, without cluttering your next discovery.
              </p>
            </div>
            <Link
              href="/tools"
              prefetch={false}
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors shrink-0"
            >
              All 11 tools →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                name: "Telegram video player",
                desc: "Paste a public Telegram video link and open the existing player.",
                href: "/telegram-video-player",
                icon: Send,
              },
              {
                name: "Direct link player",
                desc: "Bring your own video URL to the live FluxPlays player.",
                href: "/play-direct-video-links",
                icon: Play,
              },
              {
                name: "HLS stream player",
                desc: "Open your .m3u8 stream using the existing HLS player.",
                href: "/hls-m3u8-stream-player",
                icon: Play,
              },
              {
                name: "Google Drive player",
                desc: "Open the existing tool for supported shared Drive links.",
                href: "/google-drive-video-player",
                icon: Play,
              },
              {
                name: "Subtitle converter",
                desc: "Convert subtitle formats with the existing SRT and VTT tool.",
                href: "/tools/srt-to-vtt-converter",
                icon: Wrench,
              },
              {
                name: "IMDb / TMDB converter",
                desc: "Find the matching media identifier using the live converter.",
                href: "/tools/imdb-tmdb-converter",
                icon: Wrench,
              },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.name}
                  href={tool.href}
                  prefetch={false}
                  className="group bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent)]/60 rounded-2xl p-6 flex flex-col justify-between min-h-[168px] transition-colors"
                >
                  <div>
                    <Icon className="w-4 h-4 text-[var(--accent)] mb-4" />
                    <h3 className="font-[family-name:var(--font-sora)] font-semibold text-base text-[var(--text-primary)] group-hover:text-white transition-colors mb-1.5">
                      {tool.name}
                    </h3>
                    <p className="font-[family-name:var(--font-dm-sans)] text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {tool.desc}
                    </p>
                  </div>
                  <span className="mt-5 text-xs font-medium text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border)] group-hover:decoration-[var(--accent)] transition-colors">
                    Open live tool
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Telegram Announcement Banner */}
          <div className="mt-8 rounded-2xl bg-[#0e151d] border border-[#1d2d3d] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#2AABEE] flex items-center justify-center shrink-0">
                <Send className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-[family-name:var(--font-sora)] font-bold text-base text-white">
                  Good things are coming.
                </h3>
                <p className="text-xs sm:text-sm text-white/75 mt-0.5">
                  App releases, feature announcements and service updates. All on Telegram.
                </p>
              </div>
            </div>
            <a
              href="https://t.me/fluxplays"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
            >
              Join Telegram
            </a>
          </div>
        </section>

        {/* SECTION 4: STATS */}
        <LandingPageStats />

        {/* SECTION 5: BLOG PREVIEW */}
        <section className="py-20 px-4 md:px-8 max-w-[1200px] mx-auto border-t border-[var(--border-subtle)]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[
              { title: 'How to Stream Videos Without Downloading', readTime: '4 min read', href: '/blog/how-to-stream-videos-without-downloading', tag: 'Guide' },
              { title: 'MP4 vs WEBM: Which Format Streams Better?', readTime: '5 min read', href: '/blog/mp4-vs-webm-streaming', tag: 'Tech' },
              { title: 'How Browser Video Streaming Works', readTime: '6 min read', href: '/blog/how-browser-video-streaming-works', tag: 'Explained' }
            ].map(post => (
              <Link key={post.title} href={post.href} prefetch={false} className="group flex flex-col bg-[var(--bg-surface)] border border-[var(--border)] rounded-[16px] p-6 hover:border-[var(--accent)] transition-all hover:-translate-y-1">
                <span className="self-start px-3 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] text-[12px] font-bold uppercase tracking-wider mb-4">
                  {post.tag}
                </span>
                <h3 className="font-[family-name:var(--font-sora)] font-bold text-[16px] text-[var(--text-primary)] leading-snug mb-4 group-hover:text-[var(--accent)] transition-colors">
                  {post.title}
                </h3>
                <div className="mt-auto flex items-center justify-between text-[13px] text-[var(--text-muted)] font-[family-name:var(--font-dm-sans)]">
                  <span>{post.readTime}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center">
            <Link href="/blog" prefetch={false} className="text-[var(--text-primary)] font-[family-name:var(--font-dm-sans)] font-semibold hover:text-[var(--accent)] transition-colors">
              View all articles →
            </Link>
          </div>
        </section>

        {/* SECTION 6: SEO CLUSTER CONTENT */}
        <section className="py-20 px-4 md:px-8 max-w-[1200px] mx-auto border-t border-[var(--border-subtle)]">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="font-[family-name:var(--font-sora)] font-bold text-[28px] text-[var(--text-primary)] mb-4">
              A Modern, Safe Alternative to Legacy Streaming Sites
            </h2>
            <p className="font-[family-name:var(--font-dm-sans)] text-[15px] text-[var(--text-secondary)] leading-relaxed">
              Tired of invasive ads, redirects, and broken links on sites like Pantyflix, Flyflix, or Redflix? FluxPlays is built with a different philosophy: zero ads, zero tracking, and a serverless architecture that puts you in control.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-[16px] p-6 hover:border-[var(--accent)] transition-all">
              <h3 className="font-[family-name:var(--font-sora)] font-bold text-[18px] text-[var(--text-primary)] mb-3">
                Free IMDb Player & Movie Viewer
              </h3>
              <p className="font-[family-name:var(--font-dm-sans)] text-[14px] text-[var(--text-secondary)] leading-relaxed">
                If you have an IMDb ID, FluxPlays is the best movie site where you can play movie by IMDb ID instantly. Simply search by title or paste codes like <code className="text-[var(--accent)] bg-[var(--accent)]/5 px-1 py-0.5 rounded font-mono">tt0111161</code>. Our engine resolves the media to bring you buffer-free streaming in our premium browser video player with no signups.
              </p>
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-[16px] p-6 hover:border-[var(--accent)] transition-all">
              <h3 className="font-[family-name:var(--font-sora)] font-bold text-[18px] text-[var(--text-primary)] mb-3">
                Progressive Video Streaming & CDN Players
              </h3>
              <p className="font-[family-name:var(--font-dm-sans)] text-[14px] text-[var(--text-secondary)] leading-relaxed">
                FluxPlays supports direct video links, Google Drive shares, and Telegram CDN media. With advanced HLS (.m3u8) decoding, adaptive quality selection, and local subtitle uploads (SRT/WebVTT), we optimize your playback natively. Watch movies online free without downloading or saving anything to your device.
              </p>
            </div>
          </div>

          {/* Quick links to comparison pages */}
          <div className="text-center">
            <span className="font-[family-name:var(--font-dm-sans)] text-[13px] text-[var(--text-muted)] block mb-4">
              Compare us to other platforms:
            </span>
            <div className="flex flex-wrap gap-3 justify-center">
              {[
                { name: "vs Pantyflix", href: "/compare/fluxplays-vs-pantyflix" },
                { name: "vs Flyflix", href: "/compare/fluxplays-vs-flyflix" },
                { name: "vs Redflix", href: "/compare/fluxplays-vs-redflix" },
                { name: "vs Reelzone", href: "/compare/fluxplays-vs-reelzone" },
                { name: "vs Netflix", href: "/compare/fluxplays-vs-netflix" },
                { name: "vs Plex", href: "/compare/fluxplays-vs-plex" },
                { name: "vs Jellyfin", href: "/compare/fluxplays-vs-jellyfin" }
              ].map(link => (
                <Link
                  key={link.name}
                  href={link.href}
                  prefetch={false}
                  className="px-3.5 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[12px] text-[var(--text-secondary)] font-[family-name:var(--font-dm-sans)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
