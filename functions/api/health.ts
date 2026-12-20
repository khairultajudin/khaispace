import type { Env } from "../_lib/env.ts";

// Liveness only: proves Pages Functions deploy and bindings exist. No DB query, no data.
export const onRequestGet: PagesFunction<Env> = ({ env }) =>
  Response.json(
    { ok: true, bindings: Boolean(env.DB && env.UPLOADS_BUCKET && env.DIGITAL_ASSETS_BUCKET) },
    { headers: { "Cache-Control": "no-store" } },
  );
