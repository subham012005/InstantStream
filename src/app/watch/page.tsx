import { Suspense } from "react";
import type { Metadata } from "next";
import WatchLandingClient from "@/components/WatchLandingClient";

interface WatchPageProps {
  searchParams: Promise<{
    type?: string;
    id?: string;
    title?: string;
    seriesId?: string;
    s?: string;
    e?: string;
    eptitle?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: WatchPageProps): Promise<Metadata> {
  const params = await searchParams;
  const rawTitle = params.title?.trim();
  const title = rawTitle
    ? `You have to watch "${rawTitle}"! \u{1F3AC}`
    : "Watch FREE on FluxPlayer | FluxPlays";
  const description =
    "\u{1F6AB} No Ads \u2022 \u{1F513} No Login \u2022 \u{1F37F} Netflix, Prime & New Theater Movies";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "FluxPlays",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "FluxPlays" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-image.png"],
    },
  };
}

export default async function WatchPage({ searchParams }: WatchPageProps) {
  const params = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] w-full bg-[#060609] flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-[#e63b2e] border-t-transparent animate-spin" />
        </div>
      }
    >
      <WatchLandingClient
        type={params.type}
        id={params.id}
        title={params.title}
        seriesId={params.seriesId}
        s={params.s}
        e={params.e}
        eptitle={params.eptitle}
      />
    </Suspense>
  );
}
