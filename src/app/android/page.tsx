import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Smartphone, Download, ShieldCheck, CheckCircle2, Send, HelpCircle,
  ChevronRight, HardDrive, Calendar, Cpu, QrCode, Film, Tv, Sparkles, Clock
} from "lucide-react";

const APK_URL = "https://expo.dev/artifacts/eas/UhnSlNFkjj9OW06atxVVicaWRiXhl-uccUp1t4Db3cg.apk";

export const metadata: Metadata = {
  title: "Download FluxPlays Android App (APK v1.1.0)",
  description: "Netflix and Prime Video content, completely free. Newly released theater movies free, fast smooth playback, no ads, no login. Download the official FluxPlays Android APK v1.1.0.",
  alternates: {
    canonical: "https://fluxplays.live/android",
  },
  openGraph: {
    title: "Download FluxPlays Android App (APK v1.1.0)",
    description: "Netflix and Prime Video content, completely free. Fast, smooth playback. No ads. No login.",
    url: "https://fluxplays.live/android",
    type: "website",
  },
};

const PLATFORMS = [
  {
    name: "Theater Releases",
    status: "Available Now",
    statusTone: "emerald",
    desc: "Search and stream newly released theater movies free with no account.",
    icon: Film,
  },
  {
    name: "Netflix",
    status: "Available Now",
    statusTone: "emerald",
    desc: "Browse trending movies & series from the Netflix catalog — no login.",
    icon: Tv,
  },
  {
    name: "Prime Video",
    status: "Available Now",
    statusTone: "emerald",
    desc: "Watch Prime Video movies and top series smoothly with zero ads.",
    icon: Sparkles,
  },
  {
    name: "Disney+ Hotstar",
    status: "Coming Soon",
    statusTone: "amber",
    desc: "Disney+ Hotstar catalog support is coming in an upcoming update.",
    icon: Clock,
  },
];

const SCREENSHOTS = [
  {
    src: "/app-screenshots/app-home.jpg",
    title: "Home & Theater Releases",
    caption: "Search newly released theater movies or switch between Flux, Netflix, and Prime.",
    landscape: false,
  },
  {
    src: "/app-screenshots/app-netflix.jpg",
    title: "Netflix Mode",
    caption: "Curated movies and series with instant playback and zero sign-in.",
    landscape: false,
  },
  {
    src: "/app-screenshots/app-prime.jpg",
    title: "Prime Video Mode",
    caption: "Browse Prime Video picks and top series in one clean interface.",
    landscape: false,
  },
  {
    src: "/app-screenshots/app-details.jpg",
    title: "Series & Episodes",
    caption: "Season selector, episode list, IMDb ratings, and one-tap Play.",
    landscape: false,
  },
  {
    src: "/app-screenshots/app-player.jpg",
    title: "Smooth Native Player",
    caption: "Fast playback with Next Episode, speed control, and fullscreen.",
    landscape: true,
  },
];

const INSTALL_STEPS = [
  {
    step: "1",
    title: "Download the APK",
    desc: "Tap the Download APK button above to save FluxPlays.apk (35.1 MB) to your Android device.",
  },
  {
    step: "2",
    title: "Allow Unknown Apps",
    desc: "If prompted by Android, open Settings → Install unknown apps and enable permission for your browser or file manager.",
  },
  {
    step: "3",
    title: "Install & Start Watching",
    desc: "Tap the downloaded APK file, confirm Install, and open FluxPlays — no account or login required.",
  },
];

const FAQS = [
  {
    q: "Is the FluxPlays Android app free?",
    a: "Yes. Netflix and Prime Video content, completely free. Fast, smooth playback. No ads. No login.",
  },
  {
    q: "Is FluxPlays affiliated with Netflix, Amazon, or Disney+ Hotstar?",
    a: "No. FluxPlays is an independent platform and is not affiliated with, endorsed by, or connected to Netflix, Inc., Amazon.com, Inc., or Disney+ Hotstar.",
  },
  {
    q: "What Android version is required?",
    a: "FluxPlays v1.1.0 requires Android 8.0 (Oreo) or higher.",
  },
  {
    q: "Why does Android show a warning when installing an APK?",
    a: "Android displays a standard security prompt whenever you install an app outside the Google Play Store. You can revoke the 'Install unknown apps' permission right after installation.",
  },
];

export default function AndroidDownloadPage() {
  return (
    <main className="relative min-h-screen bg-[var(--bg-base)] pt-24 pb-20 overflow-hidden">
      {/* Subtle Ambient Top Glow */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[360px] rounded-full bg-[var(--accent)]/12 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative z-10 px-4 md:px-8 max-w-[1280px] mx-auto">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-8">
          <Link href="/" className="hover:text-[var(--text-primary)] transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[var(--text-primary)] font-medium">Android App</span>
        </nav>

        {/* Unboxed Cinematic Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-10 items-center pb-12 border-b border-[var(--border-subtle)] mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent)]/15 border border-[var(--accent)]/30 text-[var(--accent)] text-xs font-semibold mb-5">
              <Smartphone className="w-3.5 h-3.5" />
              <span>Official Android Release · v1.1.0</span>
            </div>

            <h1 className="font-[family-name:var(--font-sora)] font-bold text-4xl sm:text-5xl md:text-6xl text-[var(--text-primary)] tracking-tight leading-[1.06] mb-5">
              FluxPlays for <span className="text-[var(--accent)]">Android</span>
            </h1>

            <p className="font-[family-name:var(--font-dm-sans)] text-base sm:text-xl text-[var(--text-primary)] font-medium leading-relaxed max-w-2xl mb-2">
              Netflix and Prime Video content, completely free. Fast, smooth playback. No ads. No login.
            </p>
            <p className="font-[family-name:var(--font-dm-sans)] text-sm text-[var(--text-secondary)] max-w-2xl mb-2">
              Includes newly released theater movies free on the home screen — with Disney+ Hotstar coming soon.
            </p>
            <p className="text-xs text-[var(--text-muted)] mb-7">
              Independent app — not affiliated with, endorsed by, or connected to Netflix, Amazon, or Disney+ Hotstar.
            </p>

            {/* Primary Download CTA */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              <a
                href={APK_URL}
                download="FluxPlays.apk"
                className="inline-flex items-center justify-center gap-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-xl px-8 py-4 min-h-[52px] text-sm sm:text-base font-bold transition-colors shadow-lg shadow-[var(--accent)]/25"
              >
                <Download className="w-5 h-5" />
                <span>Download APK (v1.1.0)</span>
              </a>

              <a
                href="https://t.me/fluxplays"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] rounded-xl px-6 py-4 min-h-[52px] text-sm font-semibold transition-colors"
              >
                <Send className="w-4 h-4 text-[#2AABEE]" />
                <span>Join Telegram</span>
              </a>
            </div>

            {/* Verified Spec Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 max-w-2xl">
              <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <div>
                  <div className="text-[var(--text-muted)] text-[11px]">Version</div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">v1.1.0</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center gap-2.5">
                <Cpu className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <div>
                  <div className="text-[var(--text-muted)] text-[11px]">Requirement</div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">Android 8.0+</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <div>
                  <div className="text-[var(--text-muted)] text-[11px]">Released</div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">Dec 22, 2026</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center gap-2.5">
                <HardDrive className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <div>
                  <div className="text-[var(--text-muted)] text-[11px]">File Size</div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">35.1 MB</div>
                </div>
              </div>
            </div>
          </div>

          {/* Genuine QR Code Card for Desktop Visitors */}
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] text-center shadow-xl">
            <div className="w-44 h-44 rounded-xl bg-white p-3 mb-3.5 flex items-center justify-center">
              <Image
                src="/android-qr.svg"
                alt="QR code to open FluxPlays Android download page on mobile"
                width={152}
                height={152}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <QrCode className="w-4 h-4 text-[var(--accent)]" />
              <span>Scan on Android</span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-relaxed">
              Opens fluxplays.live/android directly on your phone.
            </p>
          </div>
        </section>

        {/* Platforms & Content Inside the App */}
        <section className="mb-14">
          <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-muted)] block mb-2">
            All in one app
          </span>
          <h2 className="font-[family-name:var(--font-sora)] font-bold text-2xl sm:text-3xl text-[var(--text-primary)] mb-6">
            Theater releases &amp; streaming catalogs.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLATFORMS.map((item) => {
              const Icon = item.icon;
              const isComingSoon = item.statusTone === "amber";
              return (
                <div
                  key={item.name}
                  className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <Icon className="w-5 h-5 text-[var(--accent)]" />
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          isComingSoon
                            ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                            : "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h3 className="font-[family-name:var(--font-sora)] font-semibold text-base text-[var(--text-primary)] mb-1.5">
                      {item.name}
                    </h3>
                    <p className="font-[family-name:var(--font-dm-sans)] text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Real App Screenshots Showcase */}
        <section className="mb-14">
          <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-muted)] block mb-2">
            Real app preview
          </span>
          <h2 className="font-[family-name:var(--font-sora)] font-bold text-2xl sm:text-3xl text-[var(--text-primary)] mb-2">
            Inside FluxPlays for Android
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            Actual screenshots from v1.1.0 — fast browsing, clean player controls, and zero ads.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SCREENSHOTS.filter((s) => !s.landscape).map((shot) => (
              <div
                key={shot.title}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-4 flex flex-col"
              >
                <div className="relative aspect-[9/19] w-full rounded-xl overflow-hidden bg-black border border-white/10 mb-3.5">
                  <Image
                    src={shot.src}
                    alt={shot.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-top"
                  />
                </div>
                <h3 className="font-[family-name:var(--font-sora)] font-semibold text-sm text-[var(--text-primary)] mb-1">
                  {shot.title}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {shot.caption}
                </p>
              </div>
            ))}
          </div>

          {/* Landscape Player Screenshot Feature */}
          {SCREENSHOTS.filter((s) => s.landscape).map((shot) => (
            <div
              key={shot.title}
              className="mt-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 items-center"
            >
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-white/10">
                <Image
                  src={shot.src}
                  alt={shot.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
              </div>
              <div>
                <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--accent)] block mb-2">
                  Native Playback
                </span>
                <h3 className="font-[family-name:var(--font-sora)] font-bold text-xl text-[var(--text-primary)] mb-2">
                  {shot.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                  {shot.caption}
                </p>
                <a
                  href={APK_URL}
                  download="FluxPlays.apk"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download APK</span>
                </a>
              </div>
            </div>
          ))}
        </section>

        {/* Installation Guidance & Permissions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-6 sm:p-7">
            <h2 className="font-[family-name:var(--font-sora)] font-bold text-lg text-[var(--text-primary)] mb-5">
              Installation Guide
            </h2>
            <div className="space-y-5">
              {INSTALL_STEPS.map((s) => (
                <div key={s.step} className="flex items-start gap-3.5">
                  <span className="w-7 h-7 rounded-full bg-[var(--accent)]/15 border border-[var(--accent)]/30 text-[var(--accent)] text-xs font-bold flex items-center justify-center shrink-0">
                    {s.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">{s.title}</h3>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div>
              <h2 className="font-[family-name:var(--font-sora)] font-bold text-lg text-[var(--text-primary)] mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[var(--accent)]" />
                <span>Permissions &amp; Changelog</span>
              </h2>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[var(--text-secondary)] mb-5">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  <span><strong>Network Access:</strong> Required to fetch catalog metadata and stream video.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  <span><strong>Picture-in-Picture:</strong> Optional Android system permission for floating playback.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  <span><strong>No Account Needed:</strong> Watch without signing up or sharing personal details.</span>
                </li>
              </ul>

              <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="text-xs font-semibold text-[var(--text-primary)] mb-1">
                  v1.1.0 Changelog (Dec 22, 2026)
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Added newly released theater movies, full Netflix &amp; Prime Video catalog browsing, smoother native playback, Picture-in-Picture support, and Smart TV casting.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* FAQs */}
        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-6 sm:p-7 mb-10">
          <h2 className="font-[family-name:var(--font-sora)] font-bold text-lg text-[var(--text-primary)] mb-5 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[var(--accent)]" />
            <span>Frequently Asked Questions</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAQS.map((item) => (
              <div key={item.q} className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1.5">{item.q}</h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Telegram Announcement Banner */}
        <div className="rounded-2xl bg-[#0e151d] border border-[#1d2d3d] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
      </div>
    </main>
  );
}
