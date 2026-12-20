/**
 * Decodes a t_hash_p token (`...::...::<unix_expiry_seconds>...`) and returns
 * its Unix expiry timestamp in seconds along with whether it is expired.
 */
export function parseTHashExpiry(tHashP: string | null | undefined): {
  expiresAt: number | null;
  expired: boolean;
} {
  if (!tHashP) {
    return { expiresAt: null, expired: true };
  }

  let decoded = tHashP;
  try {
    decoded = decodeURIComponent(tHashP);
  } catch {
    // Keep raw value if percent-decoding fails
  }

  const rawPart = decoded.split("::")[2];
  const parsed = rawPart ? Number(rawPart) : NaN;
  const expiresAt = Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  const nowSeconds = Math.floor(Date.now() / 1000);
  const expired = expiresAt !== null ? nowSeconds >= expiresAt : true;

  return { expiresAt, expired };
}

export function getUpstashConfig() {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
  )?.replace(/\/+$/, "");
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return { url, token };
}
