import { BIJAKLOKA_COMPLIANCE } from "@/lib/bijakloka-compliance";

export type BijaklokaSupabaseConfig = {
  url: string;
  anonKey: string;
};

export type BijaklokaEnvLike = {
  NEXT_PUBLIC_BIJAKLOKA_SUPABASE_URL?: string;
  NEXT_PUBLIC_BIJAKLOKA_SUPABASE_ANON_KEY?: string;
};

export type OtpRequestResult =
  | { ok: true }
  | { ok: false; code: "invalid_email" | "rate_limited" | "network_error" };

export type OtpVerifyResult =
  | { ok: true; accessToken: string }
  | { ok: false; code: "invalid_otp" | "network_error" };

export type DeleteCascadeResult =
  | { ok: true }
  | { ok: false; code: "delete_failed" | "network_error" };

function decodeBase64UrlToUtf8(input: string): string | null {
  try {
    const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    if (typeof atob === "function") {
      return atob(padded);
    }
    if (typeof Buffer !== "undefined") {
      return Buffer.from(padded, "base64").toString("utf8");
    }
    return null;
  } catch {
    return null;
  }
}

function isServiceRoleJwt(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const decoded = decodeBase64UrlToUtf8(parts[1]);
  if (!decoded) return false;
  try {
    const payload = JSON.parse(decoded) as { role?: unknown };
    return payload.role === "service_role";
  } catch {
    return false;
  }
}

export function readBijaklokaSupabaseConfig(
  env: BijaklokaEnvLike,
): BijaklokaSupabaseConfig | null {
  const rawUrl = env.NEXT_PUBLIC_BIJAKLOKA_SUPABASE_URL?.trim();
  const rawKey = env.NEXT_PUBLIC_BIJAKLOKA_SUPABASE_ANON_KEY?.trim();

  if (!rawUrl || !rawKey) {
    return null;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return null;
  }

  if (parsedUrl.protocol !== "https:") {
    return null;
  }

  if (isServiceRoleJwt(rawKey)) {
    return null;
  }

  return {
    url: rawUrl.replace(/\/+$/, ""),
    anonKey: rawKey,
  };
}

export function getClientBijaklokaSupabaseConfig(): BijaklokaSupabaseConfig | null {
  return readBijaklokaSupabaseConfig({
    NEXT_PUBLIC_BIJAKLOKA_SUPABASE_URL:
      process.env.NEXT_PUBLIC_BIJAKLOKA_SUPABASE_URL,
    NEXT_PUBLIC_BIJAKLOKA_SUPABASE_ANON_KEY:
      process.env.NEXT_PUBLIC_BIJAKLOKA_SUPABASE_ANON_KEY,
  });
}

export function validateDeleteEmail(email: string): boolean {
  const trimmed = email.trim();
  if (trimmed.length === 0 || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function validateOtpCode(code: string): boolean {
  return /^\d{6}$/.test(code.trim());
}

export function isDeletionConfirmMatch(input: string): boolean {
  return input.trim() === BIJAKLOKA_COMPLIANCE.confirmKeyword;
}

async function readJsonSafely(
  response: Response,
): Promise<Record<string, unknown> | null> {
  try {
    const parsed: unknown = await response.json();
    if (parsed && typeof parsed === "object") {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export async function requestDeletionOtp(
  config: BijaklokaSupabaseConfig,
  email: string,
  fetchFn: typeof fetch = fetch,
): Promise<OtpRequestResult> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!validateDeleteEmail(normalizedEmail)) {
    return { ok: false, code: "invalid_email" };
  }

  try {
    const response = await fetchFn(`${config.url}/auth/v1/otp`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: normalizedEmail,
        create_user: false,
      }),
    });

    if (response.ok) {
      return { ok: true };
    }

    if (response.status === 429) {
      return { ok: false, code: "rate_limited" };
    }

    // Avoid email enumeration when GoTrue blocks signup for an unregistered address
    if (response.status === 400 || response.status === 422) {
      const body = await readJsonSafely(response);
      const errorCode =
        typeof body?.error_code === "string" ? body.error_code : "";
      const message = typeof body?.msg === "string" ? body.msg : "";
      if (
        errorCode === "otp_disabled" ||
        /signups?\s+not\s+allowed/i.test(message)
      ) {
        return { ok: true };
      }
    }

    return { ok: false, code: "network_error" };
  } catch {
    return { ok: false, code: "network_error" };
  }
}

export async function verifyDeletionOtp(
  config: BijaklokaSupabaseConfig,
  email: string,
  token: string,
  fetchFn: typeof fetch = fetch,
): Promise<OtpVerifyResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedToken = token.trim();

  if (
    !validateDeleteEmail(normalizedEmail) ||
    !validateOtpCode(normalizedToken)
  ) {
    return { ok: false, code: "invalid_otp" };
  }

  try {
    const response = await fetchFn(`${config.url}/auth/v1/verify`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: normalizedEmail,
        token: normalizedToken,
        type: "email",
      }),
    });

    if (!response.ok) {
      if (
        response.status === 400 ||
        response.status === 401 ||
        response.status === 403 ||
        response.status === 422
      ) {
        return { ok: false, code: "invalid_otp" };
      }
      return { ok: false, code: "network_error" };
    }

    const body = await readJsonSafely(response);
    const directToken =
      typeof body?.access_token === "string" ? body.access_token : null;
    const nestedSession =
      body?.session && typeof body.session === "object"
        ? (body.session as Record<string, unknown>)
        : null;
    const nestedToken =
      typeof nestedSession?.access_token === "string"
        ? nestedSession.access_token
        : null;
    const accessToken = directToken ?? nestedToken;

    if (!accessToken) {
      return { ok: false, code: "invalid_otp" };
    }

    return { ok: true, accessToken };
  } catch {
    return { ok: false, code: "network_error" };
  }
}

export async function signOutDeletionSession(
  config: BijaklokaSupabaseConfig,
  accessToken: string,
  fetchFn: typeof fetch = fetch,
): Promise<void> {
  if (!accessToken) return;
  try {
    await fetchFn(`${config.url}/auth/v1/logout?scope=local`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
    });
  } catch {
    // Best-effort sign-out; account may already be deleted from auth.users.
  }
}

export async function executeAccountDeletionCascade(
  config: BijaklokaSupabaseConfig,
  accessToken: string,
  fetchFn: typeof fetch = fetch,
): Promise<DeleteCascadeResult> {
  if (!accessToken) {
    return { ok: false, code: "delete_failed" };
  }

  try {
    const response = await fetchFn(
      `${config.url}/functions/v1/delete-account-cascade`,
      {
        method: "POST",
        headers: {
          apikey: config.anonKey,
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      },
    );

    if (!response.ok) {
      return { ok: false, code: "delete_failed" };
    }

    await signOutDeletionSession(config, accessToken, fetchFn);
    return { ok: true };
  } catch {
    return { ok: false, code: "network_error" };
  }
}
