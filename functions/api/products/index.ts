import { methodNotAllowedResponse, productsListResponse } from "../../_lib/catalog.ts";
import type { Env } from "../../_lib/env.ts";

export const onRequestGet: PagesFunction<Env> = ({ env }) => productsListResponse(env.DB);

export const onRequest: PagesFunction<Env> = () => methodNotAllowedResponse("GET");
