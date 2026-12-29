"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Smartphone, X, Download } from "lucide-react";

const BANNER_KEY = "fluxplays-apk-banner-v2";

export default function AndroidAppBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem(BANNER_KEY);
      if (dismissed !== "true") {
        setIsVisible(true);
      }
    } catch {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      localStorage.setItem(BANNER_KEY, "true");
    } catch {}
  };

  if (!isVisible) return null;

  return (
    <section
      aria-label="FluxPlays Android App"
      className="px-4 sm:px-8 lg:px-14 w-full my-6"
    >
      <div className="relative rounded-2xl bg-[var(--bg-surface)]/90 backdrop-blur-md border border-[var(--border)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-12 shadow-sm">
        <button
          type="button"
          onClick={handleDismiss}
          className="absolute top-3 right-3 min-w-[40px] min-h-[40px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded-full transition-colors cursor-pointer"
          aria-label="Dismiss Android app banner"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/25 flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5 text-[var(--accent)]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-[family-name:var(--font-sora)] font-bold text-sm sm:text-base text-[var(--text-primary)]">
                FluxPlays for Android
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-secondary)]">
                v1.1.0 • Android 8.0+
              </span>
            </div>
            <p className="font-[family-name:var(--font-dm-sans)] text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
              Netflix and Prime Video content, completely free. Fast, smooth playback. No ads. No login.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/android"
            prefetch={false}
            className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] transition-colors fx-press"
          >
            App Details
          </Link>
          <a
            href="https://expo.dev/artifacts/eas/UhnSlNFkjj9OW06atxVVicaWRiXhl-uccUp1t4Db3cg.apk"
            download="FluxPlays.apk"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold transition-colors fx-press"
          >
            <Download className="w-4 h-4" />
            <span>Download APK</span>
          </a>
        </div>
      </div>
    </section>
  );
}
