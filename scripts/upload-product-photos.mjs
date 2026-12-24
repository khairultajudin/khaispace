// Copies the product photos in public/images/products/ to R2 as a backup copy (key: public/products/<file>).
// The live site serves the photos statically from Pages; R2 is NOT read by the shop in Fasa 1.
// Usage:
//   node scripts/upload-product-photos.mjs                       (local R2 simulator, bucket khaispace-shop-uploads-local)
//   node scripts/upload-product-photos.mjs --bucket khaispace-shop-uploads-preview --remote
// Needs `wrangler login` (or CLOUDFLARE_API_TOKEN) for --remote. No secrets are stored in this file.
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const remote = args.includes("--remote");
const bi = args.indexOf("--bucket");
const bucket = bi >= 0 ? args[bi + 1] : "khaispace-shop-uploads-local";
if (!bucket || bucket.startsWith("--")) {
  console.error("--bucket needs a bucket name");
  process.exit(2);
}

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "images", "products");
const files = readdirSync(dir).filter((f) => f.endsWith(".jpg")).sort();
if (files.length === 0) {
  console.error(`No .jpg files in ${dir}`);
  process.exit(1);
}

let failed = 0;
for (const file of files) {
  const key = `${bucket}/public/products/${file}`;
  const r = spawnSync(
    "npx",
    ["wrangler", "r2", "object", "put", key, "--file", path.join(dir, file), "--content-type", "image/jpeg", remote ? "--remote" : "--local"],
    { stdio: "inherit", shell: process.platform === "win32" },
  );
  if (r.status !== 0) failed += 1;
}
console.log(`${files.length - failed}/${files.length} uploaded to ${bucket} (${remote ? "remote" : "local"})`);
process.exit(failed === 0 ? 0 : 1);
