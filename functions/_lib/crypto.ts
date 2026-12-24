const encoder = new TextEncoder();

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** 32 random bytes as base64url (43 chars). Shown once to the customer; only its SHA-256 is stored. */
export function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

const ORDER_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** KS-YYMMDD-XXXXXX, matches the orders.order_number CHECK. Unbiased: bytes >= 252 are rejected. */
export function newOrderNumber(now: Date): string {
  const yy = String(now.getUTCFullYear() % 100).padStart(2, "0");
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(now.getUTCDate()).padStart(2, "0");
  let suffix = "";
  while (suffix.length < 6) {
    for (const b of crypto.getRandomValues(new Uint8Array(12))) {
      if (b < 252 && suffix.length < 6) suffix += ORDER_CHARS[b % 36];
    }
  }
  return `KS-${yy}${mm}${dd}-${suffix}`;
}
