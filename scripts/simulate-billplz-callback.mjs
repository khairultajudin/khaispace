#!/usr/bin/env node
// Local-only helper: sends a signed Billplz-style callback to a running dev server (mock mode).
// Usage: node scripts/simulate-billplz-callback.mjs <billId> <amountSen> [paid|failed] [baseUrl]
// The signing key comes from BILLPLZ_SIGNATURE_KEY (default: local-mock-signature-key, as in .dev.vars.example).
import { createHmac } from "node:crypto";

const [billId, amount, outcome = "paid", base = "http://localhost:8788"] = process.argv.slice(2);
if (!billId || !/^\d+$/.test(amount ?? "")) {
  console.error("Usage: node scripts/simulate-billplz-callback.mjs <billId> <amountSen> [paid|failed] [baseUrl]");
  process.exit(2);
}
if (!/^http:\/\/localhost(:\d+)?$/.test(base)) {
  console.error("Refusing: only http://localhost targets are allowed.");
  process.exit(2);
}
const key = process.env.BILLPLZ_SIGNATURE_KEY || "local-mock-signature-key";
const paid = outcome === "paid";
const fields = {
  id: billId,
  collection_id: "mock",
  paid: String(paid),
  state: paid ? "paid" : "due",
  amount,
  paid_amount: paid ? amount : "0",
  paid_at: paid ? "2026-12-24 10:00:00 +0800" : "",
};
const source = Object.entries(fields)
  .map(([k, v]) => `${k}${v}`)
  .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
  .join("|");
const x_signature = createHmac("sha256", key).update(source).digest("hex");
const res = await fetch(`${base}/api/webhooks/billplz`, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ ...fields, x_signature }).toString(),
});
console.log(res.status, await res.text());
