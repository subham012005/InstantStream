"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const PLAYER_ROUTES = [
  "/watch",
  "/imdb-movie-stream-player",
  "/play-direct-video-links",
  "/telegram-video-player",
  "/terabox-video-player",
  "/google-drive-video-player",
  "/hls-m3u8-stream-player",
  "/subtitle-video-player",
  "/watch-mp4-online-player",
  "/watch-mkv-online-player",
  "/m3u8-player-online",
  "/mp4-stream-player",
  "/browser-video-player-online",
  "/stream-url-video-player",
];

export default function TelegramFloatingButton() {
  const pathname = usePathname();
  if (PLAYER_ROUTES.some((route) => pathname?.startsWith(route))) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-40" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
      <Link
        href="https://t.me/fluxplays"
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex items-center justify-center w-12 h-12 rounded-full shadow-[0_4px_20px_rgba(42,171,238,0.35)] transition-transform duration-200 hover:scale-105 bg-white"
        aria-label="Telegram: App releases, feature announcements and service updates."
      >
        <Image
          src="/logos/telegram.svg"
          alt="Telegram"
          width={48}
          height={48}
          className="w-full h-full object-contain"
        />

        {/* Explicit label & benefit tooltip on desktop */}
        <div className="absolute right-full mr-3 px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-left opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap hidden sm:block shadow-xl">
          <p className="text-xs font-semibold text-[var(--text-primary)]">Join FluxPlays Telegram</p>
          <p className="text-[11px] text-[var(--text-secondary)]">
            App releases, feature announcements and service updates.
          </p>
        </div>
      </Link>
    </div>
  );
}
