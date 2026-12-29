"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, Send, Smartphone, ArrowRight } from "lucide-react";

export default function QuickAccessButtons() {
  return (
    <section aria-label="Platforms and App Access" className="w-full px-4 sm:px-8 lg:px-14 my-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
        <div>
          <h2 className="font-[family-name:var(--font-sora)] font-bold text-xl md:text-2xl text-[var(--text-primary)]">
            Platforms &amp; App Access
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Netflix and Prime Video content, completely free. Fast, smooth playback. No ads. No login.
          </p>
        </div>
        <span className="text-[11px] text-[var(--text-muted)]">
          Independent platform — not affiliated with Netflix or Amazon.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Netflix Shortcut -> Android App */}
        <Link
          href="/android"
          prefetch={false}
          className="group rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[#E50914]/60 p-6 flex flex-col justify-between min-h-[156px] transition-colors"
        >
          <div className="flex items-center justify-between">
            <Image src="/logos/netflix.svg" alt="Netflix content on FluxPlays" width={110} height={32} className="h-7 w-auto" />
            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-secondary)]">
              In Android App
            </span>
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[#E50914] transition-colors flex items-center gap-1.5">
              <span>Watch Netflix Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Free, fast playback with no ads and no login via the FluxPlays app.
            </p>
          </div>
        </Link>

        {/* Prime Video Shortcut -> Android App */}
        <Link
          href="/android"
          prefetch={false}
          className="group rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[#00A8E1]/60 p-6 flex flex-col justify-between min-h-[156px] transition-colors"
        >
          <div className="flex items-center justify-between">
            <Image src="/logos/prime.svg" alt="Prime Video content on FluxPlays" width={120} height={32} className="h-7 w-auto" />
            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-secondary)]">
              In Android App
            </span>
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[#00A8E1] transition-colors flex items-center gap-1.5">
              <span>Watch Prime Video Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Stream Prime Video titles free with zero ads or account required.
            </p>
          </div>
        </Link>
      </div>

      {/* Telegram & Support strip */}
      <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
        <a
          href="https://t.me/fluxplays"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#2AABEE]/15 border border-[#2AABEE]/25 flex items-center justify-center shrink-0">
            <Send className="w-4 h-4 text-[#2AABEE]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[#2AABEE] transition-colors">
              Join FluxPlays on Telegram →
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              App releases, feature announcements and service updates.
            </p>
          </div>
        </a>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/android"
            prefetch={false}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] transition-colors fx-press"
          >
            <Smartphone className="w-4 h-4 text-[var(--accent)]" />
            <span>Get Android App</span>
          </Link>
          <a
            href="https://ko-fi.com/fluxplays"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] transition-colors fx-press"
          >
            <Heart className="w-4 h-4 text-[var(--accent)] fill-current" />
            <span>Support on Ko-fi</span>
          </a>
        </div>
      </div>
    </section>
  );
}
