import type { Env } from "../../_lib/env.ts";
import { handleOrderStatus } from "../../_lib/orders.ts";

// :id is the order number (KS-YYMMDD-XXXXXX); the secret status token comes in the `t` query parameter.
export const onRequestGet: PagesFunction<Env, "id"> = ({ request, env, params }) =>
  handleOrderStatus(
    env.DB,
    Array.isArray(params.id) ? params.id[0] : params.id,
    new URL(request.url).searchParams.get("t"),
  );

export const onRequest: PagesFunction<Env, "id"> = () =>
  Response.json({ error: "method_not_allowed" }, { status: 405, headers: { Allow: "GET" } });
