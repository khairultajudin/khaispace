import type { Env } from "../../_lib/env.ts";
import { handleBillplzWebhook } from "../../_lib/orders.ts";
import { createPaymentAdapter } from "../../_lib/payments/index.ts";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let adapter;
  try {
    adapter = createPaymentAdapter(env);
  } catch {
    return Response.json({ error: "payment_not_configured" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  return handleBillplzWebhook(request, { db: env.DB, adapter });
};

export const onRequest: PagesFunction<Env> = () =>
  Response.json({ error: "method_not_allowed" }, { status: 405, headers: { Allow: "POST" } });
