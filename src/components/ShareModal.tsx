"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Share2,
  X,
  Copy,
  Check,
  Sparkles,
  ExternalLink,
  Smartphone,
} from "lucide-react";
import {
  buildShareWatchUrl,
  type WatchLinkParams,
} from "@/lib/watchLinks";

export interface ShareButtonProps extends WatchLinkParams {
  className?: string;
  iconOnly?: boolean;
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "glass" | "outline" | "solid" | "netflix";
  poster?: string;
}

interface ShareModalProps extends WatchLinkParams {
  isOpen: boolean;
  onClose: () => void;
  poster?: string;
}

const SOCIAL_PLATFORMS = [
  {
    id: "whatsapp",
    name: "WhatsApp",
    bg: "from-[#25D366]/25 to-[#128C7E]/15",
    border: "border-[#25D366]/35 hover:border-[#25D366]/70",
    text: "text-[#4ade80]",
    getUrl: (url: string, _text: string, shortTitle: string) => {
      // WhatsApp Desktop on Windows mangles 4-byte UTF-8 emojis (%F0%9F...) via whatsapp:// protocol.
      // Use BMP-safe symbols (▶, ✓, ★) for wa.me so they never render as .
      const cleanTitle = shortTitle.replace(/\s*\u{1F3AC}/gu, "").trim();
      const waText = [
        `\u25B6 ${cleanTitle}`,
        "",
        "\u2713 No Ads",
        "\u2713 No Login",
        "\u2605 Netflix, Prime & New Theater Movies",
      ].join("\n");
      return `https://wa.me/?text=${encodeURIComponent(`${waText}\n\n${url}`)}`;
    },
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d="M12.03 2a9.97 9.97 0 0 0-8.48 15.22L2 22l4.9-1.5A9.97 9.97 0 1 0 12.03 2Zm5.82 14.12c-.25.7-1.42 1.34-1.97 1.41-.51.07-1.15.1-1.86-.12-.44-.14-1-.33-1.71-.64-3-1.3-4.96-4.33-5.11-4.53-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.2 1.04-2.5.27-.3.59-.38.79-.38h.57c.18 0 .43-.07.67.51.25.6.84 2.06.91 2.21.08.15.13.33.03.53-.1.2-.15.33-.3.51-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.19.2-.3.4-.25.67-.15.28.1 1.75.83 2.05.98.3.15.5.22.58.35.07.12.07.72-.18 1.42Z" />
      </svg>
    ),
  },
  {
    id: "telegram",
    name: "Telegram",
    bg: "from-[#2AABEE]/25 to-[#229ED9]/15",
    border: "border-[#2AABEE]/35 hover:border-[#2AABEE]/70",
    text: "text-[#38bdf8]",
    getUrl: (url: string, text: string) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42Z" />
      </svg>
    ),
  },
  {
    id: "x",
    name: "X / Twitter",
    bg: "from-white/15 to-white/5",
    border: "border-white/25 hover:border-white/60",
    text: "text-white",
    getUrl: (url: string, text: string) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${text}\n\n`)}&url=${encodeURIComponent(url)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    id: "facebook",
    name: "Facebook",
    bg: "from-[#1877F2]/25 to-[#0C5AC8]/15",
    border: "border-[#1877F2]/35 hover:border-[#1877F2]/70",
    text: "text-[#60a5fa]",
    getUrl: (url: string) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
      </svg>
    ),
  },
  {
    id: "reddit",
    name: "Reddit",
    bg: "from-[#FF4500]/25 to-[#CC3700]/15",
    border: "border-[#FF4500]/35 hover:border-[#FF4500]/70",
    text: "text-[#fb923c]",
    getUrl: (url: string, _text: string, shortTitle: string) =>
      `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(shortTitle)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Zm5.5-10.37a1.38 1.38 0 0 0-2.33-.99c-1.08-.77-2.55-1.26-4.18-1.32l.71-3.35 2.33.5a1 1 0 1 0 .21-.98l-2.62-.56a.5.5 0 0 0-.59.38l-.8 3.76c-1.67.04-3.17.54-4.27 1.33a1.38 1.38 0 1 0-1.56 2.24c-.03.2-.05.4-.05.6 0 2.71 3.16 4.91 7.05 4.91s7.05-2.2 7.05-4.91c0-.2-.02-.4-.05-.6.45-.25.73-.73.73-1.01Zm-8.2 1.34a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm5.4 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm-4.9 2.31c.73.53 1.76.8 2.9.8s2.17-.27 2.9-.8a.4.4 0 1 1 .48.64c-.88.64-2.07.96-3.38.96s-2.5-.32-3.38-.96a.4.4 0 1 1 .48-.64Z" />
      </svg>
    ),
  },
];

export function ShareModal({
  isOpen,
  onClose,
  type,
  id,
  title,
  seriesId,
  s,
  e,
  eptitle,
  poster,
}: ShareModalProps) {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState<"link" | "message" | null>(null);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setMounted(true);
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!mounted) return null;

  const shareUrl = buildShareWatchUrl({ type, id, title, seriesId, s, e, eptitle });
  const episodeTag = s && e ? ` (S${s} · E${e}${eptitle ? ` — ${eptitle}` : ""})` : "";
  const displayTitle = `${title}${episodeTag}`;
  const shortShareTitle = `You have to watch "${displayTitle}"! \u{1F3AC}`;
  const shareText = [
    shortShareTitle,
    "",
    "\u{1F6AB} No Ads",
    "\u{1F513} No Login",
    "\u{1F37F} Netflix, Prime & New Theater Movies",
  ].join("\n");
  const fullInviteMessage = `${shareText}\n\n${shareUrl}`;

  const copyTextToClipboard = async (value: string, kind: "link" | "message") => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const input = document.createElement("textarea");
      input.value = value;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopied(kind);
    setTimeout(() => setCopied(null), 2200);
  };

  const handleNativeShare = async () => {
    if (typeof navigator === "undefined" || !navigator.share) return;
    try {
      await navigator.share({
        title: shortShareTitle,
        text: `${shareText}\n\n`,
        url: shareUrl,
      });
    } catch {
      // User cancelled native share
    }
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          style={{ perspective: "1200px" }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24, rotateX: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16, rotateX: -6 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={(ev) => ev.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-[#111116]/95 border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden text-white"
          >
            {/* Ambient Top Glow */}
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-48 rounded-full bg-[var(--accent)]/25 blur-3xl" />

            {/* Header */}
            <div className="relative flex items-start justify-between gap-3 p-5 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                {poster ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={poster}
                    alt={title}
                    className="w-11 h-16 rounded-lg object-cover border border-white/15 shrink-0 shadow-md"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-[var(--accent)]/20 border border-[var(--accent)]/35 flex items-center justify-center shrink-0">
                    <Share2 className="w-5 h-5 text-[var(--accent)]" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)] mb-0.5">
                    <Sparkles className="w-3 h-3" />
                    <span>Share to Friends &amp; Family</span>
                  </div>
                  <h3 className="font-[family-name:var(--font-sora)] font-bold text-base sm:text-lg text-white truncate">
                    {title}
                  </h3>
                  {episodeTag && (
                    <p className="text-xs text-white/65 truncate">{episodeTag.replace(/^\s*\(|\)\s*$/g, "")}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share modal"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/75 hover:text-white transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="relative p-5 space-y-5">
              {/* Watch Link Copy Box */}
              <div>
                <label className="block text-xs font-medium text-white/65 mb-2">
                  Instant FluxPlayer Watch Link
                </label>
                <div className="flex items-center gap-2 p-1.5 pl-3 rounded-xl bg-black/50 border border-white/15 focus-within:border-[var(--accent)]/60 transition-colors">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    onClick={(ev) => ev.currentTarget.select()}
                    className="w-full bg-transparent text-xs font-mono text-white/85 outline-none truncate border-0 p-0 focus:ring-0"
                    aria-label="Shareable watch link"
                  />
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => copyTextToClipboard(shareUrl, "link")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                      copied === "link"
                        ? "bg-emerald-500 text-white"
                        : "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white"
                    }`}
                  >
                    {copied === "link" ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Formatted Invite Message Preview + Copy */}
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-2.5">
                <pre className="font-[family-name:var(--font-dm-sans)] text-xs text-white/80 whitespace-pre-wrap leading-relaxed">
                  {shareText}
                </pre>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => copyTextToClipboard(fullInviteMessage, "message")}
                  className={`w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    copied === "message"
                      ? "bg-emerald-500 text-white"
                      : "bg-white/10 hover:bg-white/15 text-white border border-white/10"
                  }`}
                >
                  {copied === "message" ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Invite Message + Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Full Message + Link</span>
                    </>
                  )}
                </motion.button>
              </div>

              {/* Social Media Grid */}
              <div>
                <p className="text-xs font-medium text-white/65 mb-2.5">
                  Share via Social Media
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {SOCIAL_PLATFORMS.map((platform) => (
                    <motion.a
                      key={platform.id}
                      href={platform.getUrl(shareUrl, shareText, shortShareTitle)}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ y: -3, scale: 1.04 }}
                      whileTap={{ scale: 0.95 }}
                      className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-gradient-to-b ${platform.bg} border ${platform.border} ${platform.text} transition-colors`}
                    >
                      {platform.icon}
                      <span className="text-[11px] font-semibold text-white/90">
                        {platform.name.split(" ")[0]}
                      </span>
                    </motion.a>
                  ))}
                </div>
              </div>

              {/* Native Share + Info */}
              {canNativeShare && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleNativeShare}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>More Sharing Options (OS Share Sheet)</span>
                </motion.button>
              )}

              <div className="flex items-center gap-2 text-[11px] text-white/55 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                <Smartphone className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span>
                  Friends with FluxPlayer installed will jump straight into playback; others get a 1-tap download link.
                </span>
              </div>
            </div>

            {/* Animated Copy Toast inside modal */}
            <AnimatePresence>
              {copied && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-emerald-500 text-white text-xs font-bold shadow-lg flex items-center gap-1.5 pointer-events-none"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {copied === "message" ? "Message + link copied!" : "Link copied to clipboard!"}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function ShareButton({
  className = "",
  iconOnly = false,
  label = "Share",
  size = "md",
  variant = "glass",
  poster,
  ...watchParams
}: ShareButtonProps) {
  const [open, setOpen] = useState(false);

  const sizeClasses = {
    sm: iconOnly ? "w-8 h-8" : "px-3 py-1.5 text-xs min-h-[34px]",
    md: iconOnly ? "w-9 h-9" : "px-4 py-2.5 text-sm min-h-[42px]",
    lg: iconOnly ? "w-11 h-11" : "px-5 py-3.5 text-sm min-h-[48px]",
  }[size];

  const variantClasses = {
    glass:
      "bg-black/65 hover:bg-black/85 text-white/90 hover:text-white border border-white/15 backdrop-blur-md",
    outline:
      "bg-white/10 hover:bg-white/20 text-white border border-white/15 backdrop-blur-md",
    solid:
      "bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-primary)] border border-[var(--border)]",
    netflix:
      "bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md",
  }[variant];

  return (
    <>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        onClick={(ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          setOpen(true);
        }}
        aria-label={`Share ${watchParams.title}`}
        title={`Share ${watchParams.title}`}
        className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors cursor-pointer ${sizeClasses} ${variantClasses} ${className}`}
      >
        <Share2 className={size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"} />
        {!iconOnly && <span>{label}</span>}
      </motion.button>

      <ShareModal
        isOpen={open}
        onClose={() => setOpen(false)}
        poster={poster}
        {...watchParams}
      />
    </>
  );
}
