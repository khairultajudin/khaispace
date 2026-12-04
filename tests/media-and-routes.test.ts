import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { mediaSlots } from "@/lib/media";
import { ACTIVE_ROUTES } from "@/lib/routes";

const repoRoot = process.cwd();

test("ACTIVE_ROUTES contains exactly the 3 v1 Lean Start routes", () => {
  assert.deepEqual([...ACTIVE_ROUTES], ["/", "/about", "/start-a-project"]);
});

test("Required static assets, redirects, security headers, and logo/icon pack exist", () => {
  const requiredFiles = [
    "public/_redirects",
    "public/_headers",
    "public/site.webmanifest",
    "public/images/og-default.png",
    "public/images/whatsapp-qr-clean.png",
    "public/images/khaispace-wordmark-header.png",
    "public/images/khaispace-icon-192.png",
    "public/images/khaispace-icon-512.png",
    "src/app/favicon.ico",
    "src/app/icon.svg",
    "src/app/apple-icon.png",
  ];

  for (const relPath of requiredFiles) {
    const absPath = path.join(repoRoot, relPath);
    assert.ok(fs.existsSync(absPath), `Missing required file: ${relPath}`);
    assert.ok(
      fs.statSync(absPath).isFile(),
      `Expected regular file: ${relPath}`,
    );
  }

  const redirects = fs.readFileSync(
    path.join(repoRoot, "public/_redirects"),
    "utf8",
  );
  assert.match(redirects, /^\/contact\s+\/start-a-project\s+301$/m);
  assert.match(redirects, /^\/projects\s+\/\s+301$/m);
  assert.match(redirects, /^\/services\s+\/\s+302$/m);
  assert.match(redirects, /^\/lab\s+\/\s+302$/m);

  const headers = fs.readFileSync(
    path.join(repoRoot, "public/_headers"),
    "utf8",
  );
  assert.match(headers, /X-Content-Type-Options:\s*nosniff/);
  assert.match(headers, /Strict-Transport-Security:\s*max-age=31536000$/m);
  assert.equal(headers.includes("includeSubDomains"), false);
  assert.match(headers, /Content-Security-Policy:/);
});

test("mediaSlots defaults to null in v1 and any configured slot points to a valid asset", () => {
  assert.equal(mediaSlots.homeVisual, null);
  assert.equal(mediaSlots.aboutPortrait, null);

  for (const [slotId, asset] of Object.entries(mediaSlots)) {
    if (asset === null) continue;
    const diskPath = path.join(repoRoot, "public", asset.src.replace(/^\//, ""));
    assert.ok(
      fs.existsSync(diskPath),
      `mediaSlots.${slotId} references missing file ${asset.src}`,
    );
    assert.ok(asset.width > 0);
    assert.ok(asset.height > 0);
    assert.ok(asset.alt.en.trim().length > 0);
    assert.ok(asset.alt.ms.trim().length > 0);
  }
});

test("Personal hub projects and removed starter/v0 files remain absent", () => {
  const removedPaths = [
    "public/images/projects",
    "src/content/projects.ts",
    "src/lib/whatsapp-qr-base64.ts",
    "src/app/contact",
    "src/app/services",
    "src/app/lab",
    "public/file.svg",
    "public/globe.svg",
    "public/next.svg",
    "public/vercel.svg",
    "public/window.svg",
  ];

  for (const relPath of removedPaths) {
    assert.equal(
      fs.existsSync(path.join(repoRoot, relPath)),
      false,
      `Removed path must not exist: ${relPath}`,
    );
  }
});
