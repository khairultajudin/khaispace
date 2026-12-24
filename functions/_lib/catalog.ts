// Catalogue read model (Tiket 4). Runtime-neutral: no Workers-only or Node-only types, so the same
// code type-checks under tsconfig.json (tests) and tsconfig.functions.json (Pages Functions).
// Prices come only from D1; the client never supplies a price.

export const WHATSAPP_E164 = "60187604289";

export interface CatalogStatement {
  bind(...values: unknown[]): CatalogStatement;
  all<T = unknown>(): Promise<{ results: T[] }>;
  first<T = unknown>(): Promise<T | null>;
}

export interface CatalogDb {
  prepare(sql: string): CatalogStatement;
}

export interface ProductRow {
  id: string;
  slug: string;
  name_ms: string;
  name_en: string;
  category: string;
  fulfillment_type: string;
  base_price_sen: number | null;
  pricing_mode: string;
  variants_json: string;
  image_path: string | null;
  images_json: string;
  custom_text_max: number;
}

export interface ProductOptionGroup {
  key: string;
  labelMs: string;
  labelEn: string;
  options: { value: string; labelMs: string; labelEn: string; swatch: string | null }[];
}

export interface ProductDto {
  id: string;
  sku: string;
  slug: string;
  name: { ms: string; en: string };
  category: string;
  fulfillmentType: "physical" | "digital" | "service";
  pricing: { mode: "fixed" | "per_gram_quote"; amountSen: number | null; unit: "item" | "gram"; currency: "MYR" };
  image: string | null;
  images: string[];
  options: ProductOptionGroup[];
  customTextMax: number;
  checkout: boolean;
  cta: { type: "whatsapp"; urlMs: string; urlEn: string } | null;
}

export const PRODUCT_COLUMNS =
  "id, slug, name_ms, name_en, category, fulfillment_type, base_price_sen, pricing_mode, variants_json, image_path, images_json, custom_text_max";

const PRODUCT_ID = /^[a-z0-9][a-z0-9-]{1,63}$/;

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function imagePaths(row: ProductRow): string[] {
  const parsed = safeJson(row.images_json);
  const list = Array.isArray(parsed)
    ? parsed.filter((p): p is string => typeof p === "string" && p.startsWith("/images/products/"))
    : [];
  if (row.image_path && !list.includes(row.image_path)) list.unshift(row.image_path);
  return list;
}

function optionGroups(row: ProductRow): ProductOptionGroup[] {
  const parsed = safeJson(row.variants_json);
  if (!Array.isArray(parsed)) return [];
  const groups: ProductOptionGroup[] = [];
  for (const g of parsed) {
    if (!g || typeof g !== "object") continue;
    const rec = g as Record<string, unknown>;
    if (typeof rec.key !== "string" || !Array.isArray(rec.options)) continue;
    const options = rec.options.flatMap((o) => {
      if (!o || typeof o !== "object") return [];
      const opt = o as Record<string, unknown>;
      if (typeof opt.value !== "string") return [];
      return [{
        value: opt.value,
        labelMs: typeof opt.label_ms === "string" ? opt.label_ms : opt.value,
        labelEn: typeof opt.label_en === "string" ? opt.label_en : opt.value,
        swatch: typeof opt.swatch === "string" && /^#[0-9A-Fa-f]{6}$/.test(opt.swatch) ? opt.swatch : null,
      }];
    });
    groups.push({
      key: rec.key,
      labelMs: typeof rec.label_ms === "string" ? rec.label_ms : rec.key,
      labelEn: typeof rec.label_en === "string" ? rec.label_en : rec.key,
      options,
    });
  }
  return groups;
}

export function buildWhatsAppQuoteUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_E164}?text=${encodeURIComponent(message)}`;
}

export function toProductDto(row: ProductRow): ProductDto {
  const perGram = row.pricing_mode === "per_gram_quote";
  const isService = row.fulfillment_type === "service";
  const images = imagePaths(row);
  const sku = row.id.toUpperCase();
  return {
    id: row.id,
    sku,
    slug: row.slug,
    name: { ms: row.name_ms, en: row.name_en },
    category: row.category,
    fulfillmentType: row.fulfillment_type as ProductDto["fulfillmentType"],
    pricing: {
      mode: perGram ? "per_gram_quote" : "fixed",
      amountSen: row.base_price_sen,
      unit: perGram ? "gram" : "item",
      currency: "MYR",
    },
    image: images[0] ?? null,
    images,
    options: optionGroups(row),
    customTextMax: row.custom_text_max,
    // Services priced per gram are quoted on WhatsApp only: never sent to Billplz in Fasa 1.
    checkout: !perGram && !isService,
    cta: isService
      ? {
          type: "whatsapp",
          urlMs: buildWhatsAppQuoteUrl(`Salam KhaiSpace, saya ingin minta sebut harga untuk ${row.name_ms} (${sku}).`),
          urlEn: buildWhatsAppQuoteUrl(`Hi KhaiSpace, I would like a quote for ${row.name_en} (${sku}).`),
        }
      : null,
  };
}

export async function listActiveProducts(db: CatalogDb): Promise<ProductDto[]> {
  const { results } = await db
    .prepare(`SELECT ${PRODUCT_COLUMNS} FROM products WHERE is_active = 1 ORDER BY sort_order, id`)
    .all<ProductRow>();
  return results.map(toProductDto);
}

/** Accepts the product id or the SKU in any letter case (SKU01 -> sku01). Returns null if unknown or inactive. */
export async function getActiveProduct(db: CatalogDb, rawId: string): Promise<ProductDto | null> {
  const id = rawId.trim().toLowerCase();
  if (!PRODUCT_ID.test(id)) return null;
  const row = await db
    .prepare(`SELECT ${PRODUCT_COLUMNS} FROM products WHERE id = ?1 AND is_active = 1`)
    .bind(id)
    .first<ProductRow>();
  return row ? toProductDto(row) : null;
}

// --- HTTP layer (kept here so it is testable without Workers types; routes only wire env and params) ---

const NO_STORE = { "Cache-Control": "no-store" };
const CACHE_60S = { "Cache-Control": "public, max-age=60" };

export async function productsListResponse(db: CatalogDb): Promise<Response> {
  try {
    return Response.json({ products: await listActiveProducts(db) }, { headers: CACHE_60S });
  } catch {
    return Response.json({ error: "catalog_unavailable" }, { status: 503, headers: NO_STORE });
  }
}

export async function productDetailResponse(db: CatalogDb, id: string | undefined): Promise<Response> {
  try {
    const product = id ? await getActiveProduct(db, id) : null;
    if (!product) return Response.json({ error: "not_found" }, { status: 404, headers: NO_STORE });
    return Response.json({ product }, { headers: CACHE_60S });
  } catch {
    return Response.json({ error: "catalog_unavailable" }, { status: 503, headers: NO_STORE });
  }
}

export function methodNotAllowedResponse(allow: string): Response {
  return Response.json({ error: "method_not_allowed" }, { status: 405, headers: { Allow: allow } });
}
