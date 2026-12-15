// Pure, dependency-free helpers for the token-usage Edge Function.
// Kept free of Deno/Supabase APIs so the same logic is unit-testable with Node.

export const DEFAULT_ALLOWED_ORIGINS: readonly string[] = [
  "https://hub.khaispace.com",
  "https://khaispace.com",
  "http://localhost:3001",
];

export function resolveAllowedOrigins(raw: string | null | undefined): readonly string[] {
  if (!raw) return DEFAULT_ALLOWED_ORIGINS;
  const list = raw
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  return list.length > 0 ? list : DEFAULT_ALLOWED_ORIGINS;
}

export function isAllowedOrigin(
  origin: string | null | undefined,
  allowed: readonly string[],
): boolean {
  if (!origin) return false;
  return allowed.includes(origin);
}

export function corsHeadersFor(
  origin: string | null | undefined,
  allowed: readonly string[],
): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin",
  };
  if (origin && isAllowedOrigin(origin, allowed)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

// Raw DB error messages (constraint names, SQLSTATE, column names) must never
// reach a client. Log detail server-side only if logging is configured.
export const GENERIC_DB_ERROR = "Unable to complete database request.";

export type WorkspaceScopeResult =
  | { ok: true; ids: string[] }
  | { ok: false; error: string };

// Never trust a workspace_id supplied by the caller: it must be one the
// authenticated caller is already a member of (resolved server-side).
export function workspaceScope(
  allowedIds: readonly string[],
  requestedId: string | null | undefined,
): WorkspaceScopeResult {
  if (requestedId) {
    if (!allowedIds.includes(requestedId)) {
      return { ok: false, error: "Unknown or unavailable workspace_id" };
    }
    return { ok: true, ids: [requestedId] };
  }
  return { ok: true, ids: [...allowedIds] };
}

interface RateEntry {
  count: number;
  resetAt: number;
}

export class RateLimiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly now: () => number;
  private readonly hits = new Map<string, RateEntry>();

  constructor(limit: number, windowMs: number, now: () => number = Date.now) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.now = now;
  }

  check(key: string): boolean {
    const t = this.now();
    const entry = this.hits.get(key);
    if (!entry || t >= entry.resetAt) {
      this.hits.set(key, { count: 1, resetAt: t + this.windowMs });
      if (this.hits.size > 1000) {
        for (const [k, v] of this.hits) {
          if (t >= v.resetAt) this.hits.delete(k);
        }
      }
      return true;
    }
    if (entry.count >= this.limit) return false;
    entry.count += 1;
    return true;
  }
}
