import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import sitemap from "@/app/sitemap";
import { enDictionary } from "@/i18n/dictionaries/en";
import { msDictionary } from "@/i18n/dictionaries/ms";
import {
  BIJAKLOKA_COMPLIANCE,
  buildBijaklokaDeletionMailto,
} from "@/lib/bijakloka-compliance";
import {
  executeAccountDeletionCascade,
  isDeletionConfirmMatch,
  readBijaklokaSupabaseConfig,
  requestDeletionOtp,
  validateDeleteEmail,
  validateOtpCode,
  verifyDeletionOtp,
  type BijaklokaSupabaseConfig,
} from "@/lib/bijakloka-delete-client";
import {
  ACTIVE_ROUTES,
  BIJAKLOKA_COMPLIANCE_ROUTES,
  SITEMAP_ROUTES,
} from "@/lib/routes";

const repoRoot = process.cwd();

function makeFakeJwt(payload: Record<string, unknown>): string {
  const encode = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj)).toString("base64url");
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}.signature`;
}

test("BijakLoka official compliance metadata matches DG-2 approved details", () => {
  assert.equal(
    BIJAKLOKA_COMPLIANCE.operatorName,
    "MK VENTURE MAKER SOLUTION",
  );
  assert.equal(
    BIJAKLOKA_COMPLIANCE.ssmNumber,
    "202203284524 (CA0356505-U)",
  );
  assert.equal(
    BIJAKLOKA_COMPLIANCE.address,
    "BATU 13, JALAN SINTOK, 06010 CHANGLUN, KEDAH",
  );
  assert.equal(BIJAKLOKA_COMPLIANCE.supportEmail, "support@khaispace.com");
  assert.equal(BIJAKLOKA_COMPLIANCE.policyVersion, "2026-12-pdpa-v1");
  assert.equal(BIJAKLOKA_COMPLIANCE.effectiveDate.ms, "20 Disember 2026");
  assert.equal(BIJAKLOKA_COMPLIANCE.effectiveDate.en, "20 December 2026");
  assert.equal(
    BIJAKLOKA_COMPLIANCE.dpoContact.ms,
    "Hubungi pegawai pematuhan privasi di support@khaispace.com",
  );
  assert.equal(
    BIJAKLOKA_COMPLIANCE.dpoContact.en,
    "Contact our privacy compliance lead at support@khaispace.com",
  );
  assert.equal(BIJAKLOKA_COMPLIANCE.confirmKeyword, "PADAM");
});

test("buildBijaklokaDeletionMailto builds localized mailto URLs to support@khaispace.com", () => {
  const msMailto = buildBijaklokaDeletionMailto("ms");
  assert.ok(msMailto.startsWith("mailto:support@khaispace.com?subject="));
  assert.equal(
    decodeURIComponent(msMailto.split("?subject=")[1]),
    "Permohonan Padam Akaun BijakLoka",
  );

  const enMailto = buildBijaklokaDeletionMailto("en");
  assert.ok(enMailto.startsWith("mailto:support@khaispace.com?subject="));
  assert.equal(
    decodeURIComponent(enMailto.split("?subject=")[1]),
    "BijakLoka Account Deletion Request",
  );
});

test("readBijaklokaSupabaseConfig returns null when env vars are missing, insecure, or service_role", () => {
  assert.equal(readBijaklokaSupabaseConfig({}), null);
  assert.equal(
    readBijaklokaSupabaseConfig({
      NEXT_PUBLIC_BIJAKLOKA_SUPABASE_URL: "   ",
      NEXT_PUBLIC_BIJAKLOKA_SUPABASE_ANON_KEY: "abc",
    }),
    null,
  );
  assert.equal(
    readBijaklokaSupabaseConfig({
      NEXT_PUBLIC_BIJAKLOKA_SUPABASE_URL: "http://example.supabase.co",
      NEXT_PUBLIC_BIJAKLOKA_SUPABASE_ANON_KEY: "anon-key",
    }),
    null,
  );
  assert.equal(
    readBijaklokaSupabaseConfig({
      NEXT_PUBLIC_BIJAKLOKA_SUPABASE_URL: "not-a-url",
      NEXT_PUBLIC_BIJAKLOKA_SUPABASE_ANON_KEY: "anon-key",
    }),
    null,
  );

  const serviceRoleJwt = makeFakeJwt({ role: "service_role" });
  assert.equal(
    readBijaklokaSupabaseConfig({
      NEXT_PUBLIC_BIJAKLOKA_SUPABASE_URL: "https://bijakloka.supabase.co/",
      NEXT_PUBLIC_BIJAKLOKA_SUPABASE_ANON_KEY: serviceRoleJwt,
    }),
    null,
  );

  const anonJwt = makeFakeJwt({ role: "anon" });
  assert.deepEqual(
    readBijaklokaSupabaseConfig({
      NEXT_PUBLIC_BIJAKLOKA_SUPABASE_URL: "https://bijakloka.supabase.co///",
      NEXT_PUBLIC_BIJAKLOKA_SUPABASE_ANON_KEY: `  ${anonJwt}  `,
    }),
    {
      url: "https://bijakloka.supabase.co",
      anonKey: anonJwt,
    },
  );
});

test("Validation helpers enforce email, 6-digit OTP, and exact PADAM confirmation", () => {
  assert.equal(validateDeleteEmail("parent@example.com"), true);
  assert.equal(validateDeleteEmail("  parent+kid@khaispace.com "), true);
  assert.equal(validateDeleteEmail(""), false);
  assert.equal(validateDeleteEmail("not-an-email"), false);

  assert.equal(validateOtpCode("123456"), true);
  assert.equal(validateOtpCode(" 004219 "), true);
  assert.equal(validateOtpCode("12345"), false);
  assert.equal(validateOtpCode("12345a"), false);

  assert.equal(isDeletionConfirmMatch("PADAM"), true);
  assert.equal(isDeletionConfirmMatch("  PADAM  "), true);
  assert.equal(isDeletionConfirmMatch("padam"), false);
  assert.equal(isDeletionConfirmMatch("DELETE"), false);
});

test("requestDeletionOtp calls /auth/v1/otp with create_user: false and avoids email enumeration", async () => {
  const config: BijaklokaSupabaseConfig = {
    url: "https://bijakloka.supabase.co",
    anonKey: "anon-public-key",
  };

  let capturedUrl = "";
  let capturedInit: RequestInit | undefined;

  const okFetch: typeof fetch = async (input, init) => {
    capturedUrl = String(input);
    capturedInit = init;
    return new Response(JSON.stringify({}), { status: 200 });
  };

  const okResult = await requestDeletionOtp(
    config,
    "  Parent@Example.com ",
    okFetch,
  );
  assert.deepEqual(okResult, { ok: true });
  assert.equal(capturedUrl, "https://bijakloka.supabase.co/auth/v1/otp");
  assert.equal(capturedInit?.method, "POST");
  const headers = new Headers(capturedInit?.headers);
  assert.equal(headers.get("apikey"), "anon-public-key");
  assert.equal(headers.get("Authorization"), "Bearer anon-public-key");
  assert.deepEqual(JSON.parse(String(capturedInit?.body)), {
    email: "parent@example.com",
    create_user: false,
  });

  // Unregistered email returns 422 "Signups not allowed for otp" -> neutral ok to avoid enumeration
  const nonRegisteredFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        code: 422,
        error_code: "otp_disabled",
        msg: "Signups not allowed for otp",
      }),
      { status: 422 },
    );
  assert.deepEqual(
    await requestDeletionOtp(config, "unknown@example.com", nonRegisteredFetch),
    { ok: true },
  );

  // Rate limit returns rate_limited
  const rateLimitFetch: typeof fetch = async () =>
    new Response(JSON.stringify({ msg: "Rate limit exceeded" }), {
      status: 429,
    });
  assert.deepEqual(
    await requestDeletionOtp(config, "parent@example.com", rateLimitFetch),
    { ok: false, code: "rate_limited" },
  );
});

test("verifyDeletionOtp calls /auth/v1/verify with type email and extracts access_token", async () => {
  const config: BijaklokaSupabaseConfig = {
    url: "https://bijakloka.supabase.co",
    anonKey: "anon-public-key",
  };

  let capturedUrl = "";
  let capturedBody: unknown = null;

  const verifyFetch: typeof fetch = async (input, init) => {
    capturedUrl = String(input);
    capturedBody = JSON.parse(String(init?.body));
    return new Response(
      JSON.stringify({ access_token: "live-access-token-123" }),
      { status: 200 },
    );
  };

  const result = await verifyDeletionOtp(
    config,
    "Parent@Example.com",
    "654321",
    verifyFetch,
  );
  assert.deepEqual(result, { ok: true, accessToken: "live-access-token-123" });
  assert.equal(capturedUrl, "https://bijakloka.supabase.co/auth/v1/verify");
  assert.deepEqual(capturedBody, {
    email: "parent@example.com",
    token: "654321",
    type: "email",
  });

  const invalidFetch: typeof fetch = async () =>
    new Response(JSON.stringify({ msg: "Token has expired or is invalid" }), {
      status: 403,
    });
  assert.deepEqual(
    await verifyDeletionOtp(config, "parent@example.com", "000000", invalidFetch),
    { ok: false, code: "invalid_otp" },
  );
});

test("executeAccountDeletionCascade invokes delete-account-cascade with Bearer token then signs out", async () => {
  const config: BijaklokaSupabaseConfig = {
    url: "https://bijakloka.supabase.co",
    anonKey: "anon-public-key",
  };

  const calls: Array<{ url: string; method: string; auth: string | null }> = [];
  const cascadeFetch: typeof fetch = async (input, init) => {
    const url = String(input);
    const headers = new Headers(init?.headers);
    calls.push({
      url,
      method: init?.method ?? "GET",
      auth: headers.get("Authorization"),
    });
    if (url.endsWith("/functions/v1/delete-account-cascade")) {
      return new Response(JSON.stringify({ deleted: true }), { status: 200 });
    }
    // Logout after user is already erased may return 401; should still succeed
    return new Response(null, { status: 401 });
  };

  const result = await executeAccountDeletionCascade(
    config,
    "user-jwt-token",
    cascadeFetch,
  );
  assert.deepEqual(result, { ok: true });
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0], {
    url: "https://bijakloka.supabase.co/functions/v1/delete-account-cascade",
    method: "POST",
    auth: "Bearer user-jwt-token",
  });
  assert.equal(
    calls[1].url,
    "https://bijakloka.supabase.co/auth/v1/logout?scope=local",
  );
  assert.equal(calls[1].method, "POST");
  assert.equal(calls[1].auth, "Bearer user-jwt-token");
});

test("BijakLoka routes are registered in sitemap and compliance pages exist without placeholders or forbidden secrets", () => {
  assert.deepEqual([...ACTIVE_ROUTES], ["/", "/about", "/start-a-project"]);
  assert.deepEqual(
    [...BIJAKLOKA_COMPLIANCE_ROUTES],
    ["/bijakloka/privacy", "/bijakloka/delete-account"],
  );
  assert.deepEqual([...SITEMAP_ROUTES], [
    "/",
    "/about",
    "/start-a-project",
    "/shop",
    "/bijakloka/privacy",
    "/bijakloka/delete-account",
  ]);

  const entries = sitemap();
  const urls = entries.map((entry) => entry.url);
  assert.ok(urls.includes("https://khaispace.com/bijakloka/privacy"));
  assert.ok(urls.includes("https://khaispace.com/bijakloka/delete-account"));

  const serializedCopy = JSON.stringify([
    enDictionary.bijakloka,
    msDictionary.bijakloka,
    enDictionary.meta.bijaklokaPrivacy,
    enDictionary.meta.bijaklokaDeleteAccount,
    msDictionary.meta.bijaklokaPrivacy,
    msDictionary.meta.bijaklokaDeleteAccount,
  ]);

  assert.equal(serializedCopy.includes("SAHKAN KHAI"), false);
  assert.equal(serializedCopy.includes("CONFIRM WITH KHAI"), false);
  assert.ok(serializedCopy.includes("MK VENTURE MAKER SOLUTION"));
  assert.ok(serializedCopy.includes("202203284524 (CA0356505-U)"));
  assert.ok(
    serializedCopy.includes("BATU 13, JALAN SINTOK, 06010 CHANGLUN, KEDAH"),
  );
  assert.ok(serializedCopy.includes("support@khaispace.com"));
  assert.ok(serializedCopy.includes("2026-12-pdpa-v1"));
  assert.ok(serializedCopy.includes("20 Disember 2026"));
  assert.ok(serializedCopy.includes("20 December 2026"));
  assert.ok(serializedCopy.includes("PADAM"));

  const requiredPages = [
    "src/app/bijakloka/privacy/page.tsx",
    "src/app/bijakloka/delete-account/page.tsx",
  ];
  for (const relPath of requiredPages) {
    const absPath = path.join(repoRoot, relPath);
    assert.ok(fs.existsSync(absPath), `Missing page: ${relPath}`);
    const content = fs.readFileSync(absPath, "utf8");
    assert.equal(content.includes("SERVICE_ROLE_KEY"), false);
    assert.equal(content.includes("apps/hub"), false);
  }
});

test("Security headers allow Supabase HTTPS connect-src while preserving Cloudflare Analytics and HSTS policy", () => {
  const headers = fs.readFileSync(
    path.join(repoRoot, "public/_headers"),
    "utf8",
  );
  assert.match(headers, /Strict-Transport-Security:\s*max-age=31536000$/m);
  assert.equal(headers.includes("includeSubDomains"), false);
  assert.match(
    headers,
    /script-src[^;\n]*https:\/\/static\.cloudflareinsights\.com/,
  );
  assert.match(
    headers,
    /connect-src[^;\n]*https:\/\/cloudflareinsights\.com[^;\n]*https:\/\/\*\.supabase\.co/,
  );
});
