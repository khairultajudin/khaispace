import { methodNotAllowedResponse, productDetailResponse } from "../../_lib/catalog.ts";
import type { Env } from "../../_lib/env.ts";

export const onRequestGet: PagesFunction<Env, "id"> = ({ env, params }) =>
  productDetailResponse(env.DB, Array.isArray(params.id) ? params.id[0] : params.id);

export const onRequest: PagesFunction<Env, "id"> = () => methodNotAllowedResponse("GET");
