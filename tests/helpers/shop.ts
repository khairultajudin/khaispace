/* eslint-disable @typescript-eslint/no-explicit-any -- test fixtures read loosely-typed JSON/SQL rows */
import { createHmac } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";

import { handleCheckout } from "../../functions/_lib/checkout.ts";
import type { ShopDb } from "../../functions/_lib/db.ts";
import { BillplzAdapter } from "../../functions/_lib/payments/billplz.ts";
import type { FetchLike } from "../../functions/_lib/payments/types.ts";
import { seededSqlite, wrapD1 } from "./d1.ts";

export const SITE = "https://shop.example.test";
export const SIGNATURE_KEY = "S-test-signature-key-123";
export const API_KEY = "secret-billplz-api-key-do-not-leak";

export interface Ctx {
  sqlite: DatabaseSync;
  db: ShopDb;
  adapter: BillplzAdapter;
  billRequests: URLSearchParams[];
}

export function newCtx(fetchImpl?: FetchLike): Ctx {
  const sqlite = seededSqlite();
  const billRequests: URLSearchParams[] = [];
  let n = 0;
  const fake: FetchLike =
    fetchImpl ??
    (async (_url, init) => {
      billRequests.push(new URLSearchParams(init?.body ?? ""));
      n += 1;
      const id = `bill_${n}`;
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ id, url: `https://www.billplz-sandbox.com/bills/${id}` }),
      };
    });
  const adapter = new BillplzAdapter({
    baseUrl: "https://www.billplz-sandbox.com/api/v3",
    collectionId: "col_abc123",
    apiKey: API_KEY,
    signatureKey: SIGNATURE_KEY,
    fetchImpl: fake,
  });
  return { sqlite, db: wrapD1(sqlite), adapter, billRequests };
}

export const validBody = (over: Record<string, unknown> = {}) => ({
  locale: "ms",
  customer: { name: "Aiman Hakim", email: "Aiman@Example.com", phone: "012-345 6789" },
  shippingRegion: "peninsular",
  shippingAddress: "No 1, Jalan Contoh 2, Taman Ujian, 40000 Shah Alam, Selangor",
  items: [
    {
      productId: "SKU01",
      quantity: 1,
      options: { style: "wedge", base_colour: "black", text_colour: "white" },
      customText: "Aiman",
    },
  ],
  ...over,
});

export function checkoutRequest(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request(`${SITE}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

export async function checkout(ctx: Ctx, body: unknown, headers: Record<string, string> = {}) {
  const res = await handleCheckout(checkoutRequest(body, headers), { db: ctx.db, adapter: ctx.adapter, siteBaseUrl: SITE });
  return { res, json: (await res.json()) as Record<string, any> };
}

/** Billplz-style signed POST callback: fields sorted case-insensitively as "keyvalue", joined with "|". */
export function signedCallback(fields: Record<string, string>, key = SIGNATURE_KEY): Request {
  const source = Object.entries(fields)
    .map(([k, v]) => `${k}${v}`)
    .sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0))
    .join("|");
  const x_signature = createHmac("sha256", key).update(source).digest("hex");
  return new Request(`${SITE}/api/webhooks/billplz`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ ...fields, x_signature }).toString(),
  });
}

export const paidFields = (billId: string, amount: number, paid = true, paidAt = "2026-12-24 10:00:00 +0800") => ({
  id: billId,
  collection_id: "col_abc123",
  paid: String(paid),
  state: paid ? "paid" : "due",
  amount: String(amount),
  paid_amount: paid ? String(amount) : "0",
  paid_at: paid ? paidAt : "",
});
