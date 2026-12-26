export type WatchPlatformType = "netflix" | "prime" | "imdb";

export interface WatchLinkParams {
  type: WatchPlatformType;
  id: string;
  title: string;
  seriesId?: string;
  s?: string | number;
  e?: string | number;
  eptitle?: string;
}

function encodeQueryPairs(pairs: Array<[string, string | undefined | null]>): string {
  return pairs
    .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== "")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value).trim())}`)
    .join("&");
}

export function isValidWatchType(value: string | null | undefined): value is WatchPlatformType {
  return value === "netflix" || value === "prime" || value === "imdb";
}

export function buildFluxPlayerDeepLink(params: WatchLinkParams): string {
  const { type, id, title, seriesId, s, e, eptitle } = params;

  if (type === "netflix") {
    const query = encodeQueryPairs([
      ["id", id],
      ["title", title],
      ["seriesId", seriesId],
      ["s", s !== undefined && s !== null ? String(s) : undefined],
      ["e", e !== undefined && e !== null ? String(e) : undefined],
      ["eptitle", eptitle],
    ]);
    return `mobile://netflix-player?${query}`;
  }

  if (type === "prime") {
    const query = encodeQueryPairs([
      ["id", id],
      ["title", title],
      ["seriesId", seriesId],
      ["eptitle", eptitle],
    ]);
    return `mobile://primevideo-player?${query}`;
  }

  const query = encodeQueryPairs([
    ["imdb", id],
    ["title", title],
  ]);
  return `mobile://player?${query}`;
}

export function buildWatchPagePath(params: WatchLinkParams): string {
  const query = encodeQueryPairs([
    ["type", params.type],
    ["id", params.id],
    ["title", params.title],
    ["seriesId", params.seriesId],
    ["s", params.s !== undefined && params.s !== null ? String(params.s) : undefined],
    ["e", params.e !== undefined && params.e !== null ? String(params.e) : undefined],
    ["eptitle", params.eptitle],
  ]);
  return `/watch?${query}`;
}

export function buildShareWatchUrl(params: WatchLinkParams): string {
  const path = buildWatchPagePath(params);
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}${path}`;
  }
  return `https://www.fluxplays.live${path}`;
}
