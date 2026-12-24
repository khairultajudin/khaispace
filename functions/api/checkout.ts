import { handleCheckout } from "../_lib/checkout.ts";
import type { Env } from "../_lib/env.ts";
import { createPaymentAdapter } from "../_lib/payments/index.ts";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let adapter;
  try {
    adapter = createPaymentAdapter(env);
  } catch {
    // Checked before any order is written, so a missing key never leaves a dangling order.
    return Response.json({ error: "payment_not_configured" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  return handleCheckout(request, { db: env.DB, adapter, siteBaseUrl: env.SITE_BASE_URL });
};

export const onRequest: PagesFunction<Env> = () =>
  Response.json({ error: "method_not_allowed" }, { status: 405, headers: { Allow: "POST" } });
