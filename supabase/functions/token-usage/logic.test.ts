import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_ALLOWED_ORIGINS,
  GENERIC_DB_ERROR,
  RateLimiter,
  corsHeadersFor,
  isAllowedOrigin,
  resolveAllowedOrigins,
  workspaceScope,
} from "./logic.ts";

test("CORS only allows configured real origins", () => {
  assert.equal(isAllowedOrigin("https://hub.khaispace.com", DEFAULT_ALLOWED_ORIGINS), true);
  assert.equal(isAllowedOrigin("https://khaispace.com", DEFAULT_ALLOWED_ORIGINS), true);
  assert.equal(isAllowedOrigin("http://localhost:3001", DEFAULT_ALLOWED_ORIGINS), true);
  assert.equal(isAllowedOrigin("https://evil.example", DEFAULT_ALLOWED_ORIGINS), false);
  assert.equal(isAllowedOrigin(null, DEFAULT_ALLOWED_ORIGINS), false);
  assert.equal(isAllowedOrigin("https://hub.khaispace.com.evil.example", DEFAULT_ALLOWED_ORIGINS), false);
});

test("CORS env override replaces defaults and trims entries", () => {
  const origins = resolveAllowedOrigins(" https://a.example , https://b.example ,, ");
  assert.deepEqual(origins, ["https://a.example", "https://b.example"]);
  assert.equal(isAllowedOrigin("https://hub.khaispace.com", origins), false);
});

test("CORS response never uses wildcard and reflects only allowed origin", () => {
  const ok = corsHeadersFor("https://hub.khaispace.com", DEFAULT_ALLOWED_ORIGINS);
  assert.equal(ok["Access-Control-Allow-Origin"], "https://hub.khaispace.com");
  assert.equal(ok["Vary"], "Origin");
  const denied = corsHeadersFor("https://evil.example", DEFAULT_ALLOWED_ORIGINS);
  assert.equal("Access-Control-Allow-Origin" in denied, false);
  assert.equal(Object.values(denied).includes("*"), false);
});

test("DB errors returned to clients are generic", () => {
  assert.equal(GENERIC_DB_ERROR, "Unable to complete database request.");
  assert.equal(GENERIC_DB_ERROR.includes("permission denied"), false);
  assert.equal(GENERIC_DB_ERROR.includes("duplicate key"), false);
});

test("workspace scope rejects IDs the caller does not belong to (IDOR)", () => {
  const allowed = ["11111111-1111-1111-1111-111111111111", "22222222-2222-2222-2222-222222222222"];
  assert.deepEqual(workspaceScope(allowed, null), { ok: true, ids: allowed });
  assert.deepEqual(workspaceScope(allowed, allowed[1]), { ok: true, ids: [allowed[1]] });
  assert.equal(workspaceScope(allowed, "33333333-3333-3333-3333-333333333333").ok, false);
  assert.deepEqual(workspaceScope([], null), { ok: true, ids: [] });
});

test("rate limiter blocks requests over the fixed-window threshold", () => {
  let now = 1000;
  const limiter = new RateLimiter(2, 10_000, () => now);
  assert.equal(limiter.check("ip:1.2.3.4"), true);
  assert.equal(limiter.check("ip:1.2.3.4"), true);
  assert.equal(limiter.check("ip:1.2.3.4"), false);
  now += 10_001;
  assert.equal(limiter.check("ip:1.2.3.4"), true);
  assert.equal(limiter.check("ip:9.9.9.9"), true);
});
