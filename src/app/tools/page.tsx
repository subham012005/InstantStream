import Link from "next/link";
import type { Metadata } from "next";
import { Play, Send, Wrench } from "lucide-react";

export const metadata: Metadata = {
  title: "Free Video Tools & Media Converters — FluxPlays",
  description: "Free online streaming utilities and developer tools: IMDb player, M3U8 HLS player, SRT to VTT subtitle converter, IPTV validator, and latency tester.",
  alternates: {
    canonical: "https://fluxplays.live/tools",
  },
  openGraph: {
    title: "Free Video Tools & Media Converters — FluxPlays",
    description: "Free online streaming utilities and developer tools: IMDb player, M3U8 HLS player, SRT to VTT subtitle converter, IPTV validator, and latency tester.",
    url: "https://fluxplays.live/tools",
    type: "website",
  },
};

const toolsList = [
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
  {
    name: "IMDb movie player",
    desc: "Paste any IMDb ID to stream the movie or series directly.",
    href: "/imdb-movie-stream-player",
    icon: Play,
  },
  {
    name: "TeraBox video player",
    desc: "Stream TeraBox video share links online without login.",
    href: "/terabox-video-player",
    icon: Play,
  },
  {
    name: "Subtitle video player",
    desc: "Load and test SRT or VTT subtitles against any video.",
    href: "/subtitle-video-player",
    icon: Play,
  },
  {
    name: "IPTV playlist validator",
    desc: "Validate, parse, and verify M3U playlists and channels.",
    href: "/tools/iptv-playlist-validator",
    icon: Wrench,
  },
  {
    name: "HLS latency tester",
    desc: "Measure connection latency and verify HLS stream configs.",
    href: "/tools/hls-latency-tester",
    icon: Wrench,
  },
];

export default function ToolsHub() {
  return (
    <main className="min-h-screen bg-[var(--bg-base)] pt-24 pb-20 px-4 md:px-8 max-w-[1320px] mx-auto">
      <div className="mb-10">
        <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-muted)] block mb-2">
          A little more useful
        </span>
        <h1 className="font-[family-name:var(--font-sora)] font-bold text-3xl sm:text-4xl md:text-5xl text-[var(--text-primary)] tracking-tight mb-3">
          Your links. Your tools.
        </h1>
        <p className="font-[family-name:var(--font-dm-sans)] text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl">
          Keep the utilities you need, without cluttering your next discovery.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {toolsList.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.name}
              href={tool.href}
              className="group bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent)]/60 rounded-2xl p-6 flex flex-col justify-between min-h-[168px] transition-colors"
            >
              <div>
                <Icon className="w-4 h-4 text-[var(--accent)] mb-4" />
                <h2 className="font-[family-name:var(--font-sora)] font-semibold text-base text-[var(--text-primary)] group-hover:text-white transition-colors mb-1.5">
                  {tool.name}
                </h2>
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
      <div className="mt-10 rounded-2xl bg-[#0e151d] border border-[#1d2d3d] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#2AABEE] flex items-center justify-center shrink-0">
            <Send className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-[family-name:var(--font-sora)] font-bold text-base text-white">
              Good things are coming.
            </h2>
            <p className="text-xs sm:text-sm text-white/75 mt-0.5">
              App releases, feature announcements and service updates. All on Telegram.
            </p>
          </div>
        </div>
        <a
          href="https://t.me/fluxplays"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl bg-[#2AABEE] hover:bg-[#229ED9] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
        >
          Join Telegram
        </a>
      </div>
    </main>
  );
}
