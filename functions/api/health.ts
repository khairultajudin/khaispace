import type { Env } from "../_lib/env.ts";

// Liveness only: proves Pages Functions deploy and the D1 binding exists (R2 is optional for now). No DB query, no data.
export const onRequestGet: PagesFunction<Env> = ({ env }) =>
  Response.json(
    { ok: true, db: Boolean(env.DB), r2: Boolean(env.UPLOADS_BUCKET && env.DIGITAL_ASSETS_BUCKET) },
    { headers: { "Cache-Control": "no-store" } },
  );
