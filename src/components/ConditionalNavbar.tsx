"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";

function ConditionalNavbarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [playerActive, setPlayerActive] = useState(false);

  useEffect(() => {
    const onPlayerState = (e: Event) => {
      const custom = e as CustomEvent<{ playing?: boolean }>;
      setPlayerActive(Boolean(custom.detail?.playing));
    };
    window.addEventListener("fluxplays_player_state", onPlayerState);
    return () => window.removeEventListener("fluxplays_player_state", onPlayerState);
  }, []);

  // Reset if navigating away from player route
  useEffect(() => {
    if (!pathname?.startsWith("/imdb-movie-stream-player")) {
      setPlayerActive(false);
    }
  }, [pathname]);

  if (pathname?.startsWith("/watch") || playerActive) {
    return null;
  }

  return <Navbar />;
}

export default function ConditionalNavbar() {
  return (
    <React.Suspense fallback={null}>
      <ConditionalNavbarInner />
    </React.Suspense>
  );
}
