import {
  PaymentProviderError,
  type CallbackOutcome,
  type CreateBillInput,
  type CreateBillResult,
  type FetchLike,
  type PaymentAdapter,
  type VerifyCallbackResult,
} from "./types.ts";

export interface BillplzConfig {
  baseUrl: string;
  collectionId: string;
  apiKey: string;
  signatureKey: string;
  fetchImpl?: FetchLike;
}

const encoder = new TextEncoder();
const defaultFetch: FetchLike = (input, init) => globalThis.fetch(input, init);
const BILLPLZ_QUERY_KEY_RE = /^billplz\[([^\]]+)\]$/;
const NON_NEGATIVE_INT_RE = /^\d+$/;
const PAID_AT_RE =
  /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?\s*(?:(Z)|([+-])(\d{2}):?(\d{2}))$/;

function compareAsciiCaseInsensitive(a: string, b: string): number {
  const al = a.toLowerCase();
  const bl = b.toLowerCase();
  if (al < bl) return -1;
  if (al > bl) return 1;
  return 0;
}

function bytesToLowerHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    const byte = bytes[i] ?? 0;
    out += byte.toString(16).padStart(2, "0");
  }
  return out;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

async function computeHmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return bytesToLowerHex(new Uint8Array(sig));
}

function parseNonNegativeInt(raw: string): number | null {
  if (!NON_NEGATIVE_INT_RE.test(raw)) return null;
  const num = Number(raw);
  if (!Number.isSafeInteger(num) || num < 0) return null;
  return num;
}

function parseBillplzPaidAt(raw: string): { valid: true; iso: string | null } | { valid: false } {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return { valid: true, iso: null };
  }

  const match = PAID_AT_RE.exec(trimmed);
  if (!match) {
    return { valid: false };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const msRaw = match[7] ?? "";
  const ms = msRaw ? Number(msRaw.padEnd(3, "0")) : 0;
  const isUtcZ = match[8] === "Z";
  const tzSign = match[9];
  const tzHour = tzSign ? Number(match[10]) : 0;
  const tzMinute = tzSign ? Number(match[11]) : 0;

  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour > 23 ||
    minute > 59 ||
    second > 59 ||
    tzHour > 23 ||
    tzMinute > 59
  ) {
    return { valid: false };
  }

  const localAsUtc = new Date(Date.UTC(year, month - 1, day, hour, minute, second, ms));
  if (
    localAsUtc.getUTCFullYear() !== year ||
    localAsUtc.getUTCMonth() !== month - 1 ||
    localAsUtc.getUTCDate() !== day
  ) {
    return { valid: false };
  }

  const offsetMinutes = isUtcZ ? 0 : (tzSign === "+" ? 1 : -1) * (tzHour * 60 + tzMinute);
  const utcMs = localAsUtc.getTime() - offsetMinutes * 60_000;
  return { valid: true, iso: new Date(utcMs).toISOString() };
}

function isHttpsUrl(value: string): boolean {
  if (!value.startsWith("https://")) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function failCallback(
  reason: "missing_signature" | "bad_signature" | "malformed_payload",
  rawPayload: Record<string, string>,
): VerifyCallbackResult {
  return {
    ok: false,
    provider: "billplz",
    reason,
    rawPayload,
  };
}

export class BillplzAdapter implements PaymentAdapter {
  readonly provider = "billplz" as const;

  private readonly baseUrl: string;
  private readonly collectionId: string;
  private readonly apiKey: string;
  private readonly signatureKey: string;
  private readonly fetchImpl: FetchLike;

  constructor(config: BillplzConfig) {
    const baseUrl = config.baseUrl.trim().replace(/\/+$/, "");
    const collectionId = config.collectionId.trim();
    const apiKey = config.apiKey.trim();
    const signatureKey = config.signatureKey.trim();

    if (!baseUrl || !collectionId || !apiKey || !signatureKey) {
      throw new PaymentProviderError("billplz", "Billplz adapter configuration is incomplete");
    }

    this.baseUrl = baseUrl;
    this.collectionId = collectionId;
    this.apiKey = apiKey;
    this.signatureKey = signatureKey;
    this.fetchImpl = config.fetchImpl ?? defaultFetch;
  }

  async createBill(input: CreateBillInput): Promise<CreateBillResult> {
    if (!Number.isSafeInteger(input.amountSen) || input.amountSen <= 0) {
      throw new PaymentProviderError("billplz", "Bill amount must be a positive integer in sen");
    }

    const description = input.description.trim();
    if (description.length === 0 || description.length > 200) {
      throw new PaymentProviderError(
        "billplz",
        "Bill description must be between 1 and 200 characters",
      );
    }

    const customerName = input.customerName.trim();
    const customerEmail = input.customerEmail.trim();
    const customerPhone = input.customerPhone.trim();
    const callbackUrl = input.callbackUrl.trim();
    const redirectUrl = input.redirectUrl.trim();
    const orderNumber = input.orderNumber.trim();

    if (!customerName || !customerEmail || !callbackUrl || !redirectUrl || !orderNumber) {
      throw new PaymentProviderError("billplz", "Bill request is missing required fields");
    }

    const body = new URLSearchParams();
    body.set("collection_id", this.collectionId);
    body.set("email", customerEmail);
    if (customerPhone) {
      body.set("mobile", customerPhone);
    }
    body.set("name", customerName);
    body.set("amount", String(input.amountSen));
    body.set("callback_url", callbackUrl);
    body.set("redirect_url", redirectUrl);
    body.set("description", description);
    body.set("reference_1_label", "Order");
    body.set("reference_1", orderNumber);

    const endpoint = `${this.baseUrl}/bills`;
    const authHeader = `Basic ${btoa(`${this.apiKey}:`)}`;

    let response;
    try {
      response = await this.fetchImpl(endpoint, {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: body.toString(),
      });
    } catch {
      throw new PaymentProviderError("billplz", "Failed to reach Billplz API", null);
    }

    if (!response.ok) {
      throw new PaymentProviderError(
        "billplz",
        `Billplz createBill failed with HTTP ${response.status}`,
        response.status,
      );
    }

    let text: string;
    try {
      text = await response.text();
    } catch {
      throw new PaymentProviderError(
        "billplz",
        "Failed to read Billplz response body",
        response.status,
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new PaymentProviderError(
        "billplz",
        "Billplz createBill returned invalid JSON",
        response.status,
      );
    }

    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      throw new PaymentProviderError(
        "billplz",
        "Billplz createBill returned an unexpected payload",
        response.status,
      );
    }

    const record = parsed as Record<string, unknown>;
    const billId = typeof record.id === "string" ? record.id.trim() : "";
    const paymentUrl = typeof record.url === "string" ? record.url.trim() : "";

    if (!billId || !isHttpsUrl(paymentUrl)) {
      throw new PaymentProviderError(
        "billplz",
        "Billplz createBill response missing valid bill id or https payment url",
        response.status,
      );
    }

    return {
      provider: "billplz",
      billId,
      paymentUrl,
      rawResponse: record,
    };
  }

  async verifyCallback(request: Request): Promise<VerifyCallbackResult> {
    try {
      const method = request.method.toUpperCase();
      if (method === "POST") {
        return await this.verifyPostCallback(request);
      }
      if (method === "GET") {
        return await this.verifyGetRedirect(request);
      }
      return failCallback("malformed_payload", {});
    } catch {
      return failCallback("malformed_payload", {});
    }
  }

  private async verifyPostCallback(request: Request): Promise<VerifyCallbackResult> {
    const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
    if (
      contentType.includes("application/json") ||
      contentType.includes("multipart/")
    ) {
      return failCallback("malformed_payload", {});
    }

    let bodyText: string;
    try {
      bodyText = await request.text();
    } catch {
      return failCallback("malformed_payload", {});
    }

    const params = new URLSearchParams(bodyText);
    const fields = new Map<string, string>();
    const rawPayload: Record<string, string> = {};

    for (const [key, value] of params.entries()) {
      if (fields.has(key)) {
        return failCallback("malformed_payload", rawPayload);
      }
      fields.set(key, value);
      rawPayload[key] = value;
    }

    const providedSignature = fields.get("x_signature");
    if (!providedSignature || providedSignature.trim() === "") {
      return failCallback("missing_signature", rawPayload);
    }

    const sourceParts: string[] = [];
    for (const [key, value] of fields.entries()) {
      if (key === "x_signature") continue;
      sourceParts.push(`${key}${value}`);
    }
    sourceParts.sort(compareAsciiCaseInsensitive);
    const sourceString = sourceParts.join("|");

    const expectedHex = await computeHmacSha256Hex(this.signatureKey, sourceString);
    if (!constantTimeEqual(encoder.encode(expectedHex), encoder.encode(providedSignature))) {
      return failCallback("bad_signature", rawPayload);
    }

    const billId = (fields.get("id") ?? "").trim();
    const paidRaw = fields.get("paid");
    if (!billId || (paidRaw !== "true" && paidRaw !== "false")) {
      return failCallback("malformed_payload", rawPayload);
    }

    const amountRaw = fields.get("amount");
    if (amountRaw === undefined) {
      return failCallback("malformed_payload", rawPayload);
    }
    const amount = parseNonNegativeInt(amountRaw);
    if (amount === null) {
      return failCallback("malformed_payload", rawPayload);
    }

    let paidAmount: number | null = null;
    if (fields.has("paid_amount")) {
      const paidAmountRaw = fields.get("paid_amount") ?? "";
      paidAmount = parseNonNegativeInt(paidAmountRaw);
      if (paidAmount === null) {
        return failCallback("malformed_payload", rawPayload);
      }
    }

    const paidAtRaw = fields.get("paid_at") ?? "";
    const parsedPaidAt = parseBillplzPaidAt(paidAtRaw);
    if (!parsedPaidAt.valid) {
      return failCallback("malformed_payload", rawPayload);
    }

    const outcome: CallbackOutcome = paidRaw === "true" ? "paid" : "failed";
    const amountSen = paidRaw === "true" && paidAmount !== null ? paidAmount : amount;

    return {
      ok: true,
      provider: "billplz",
      billId,
      outcome,
      amountSen,
      paidAt: parsedPaidAt.iso,
      eventKey: `billplz:${billId}:${paidRaw}:${paidAtRaw}`,
      rawPayload,
    };
  }

  private async verifyGetRedirect(request: Request): Promise<VerifyCallbackResult> {
    let url: URL;
    try {
      url = new URL(request.url);
    } catch {
      return failCallback("malformed_payload", {});
    }

    const fields = new Map<string, string>();
    const rawPayload: Record<string, string> = {};

    for (const [key, value] of url.searchParams.entries()) {
      const match = BILLPLZ_QUERY_KEY_RE.exec(key);
      if (!match) continue;
      const innerKey = match[1];
      if (!innerKey) continue;
      if (fields.has(innerKey)) {
        return failCallback("malformed_payload", rawPayload);
      }
      fields.set(innerKey, value);
      rawPayload[key] = value;
    }

    const providedSignature = fields.get("x_signature");
    if (!providedSignature || providedSignature.trim() === "") {
      return failCallback("missing_signature", rawPayload);
    }

    const sourceParts: string[] = [];
    for (const [innerKey, value] of fields.entries()) {
      if (innerKey === "x_signature") continue;
      sourceParts.push(`billplz${innerKey}${value}`);
    }
    sourceParts.sort(compareAsciiCaseInsensitive);
    const sourceString = sourceParts.join("|");

    const expectedHex = await computeHmacSha256Hex(this.signatureKey, sourceString);
    if (!constantTimeEqual(encoder.encode(expectedHex), encoder.encode(providedSignature))) {
      return failCallback("bad_signature", rawPayload);
    }

    const billId = (fields.get("id") ?? "").trim();
    const paidRaw = fields.get("paid");
    if (!billId || (paidRaw !== "true" && paidRaw !== "false")) {
      return failCallback("malformed_payload", rawPayload);
    }

    const paidAtRaw = fields.get("paid_at") ?? "";
    const parsedPaidAt = parseBillplzPaidAt(paidAtRaw);
    if (!parsedPaidAt.valid) {
      return failCallback("malformed_payload", rawPayload);
    }

    const outcome: CallbackOutcome = paidRaw === "true" ? "paid" : "failed";

    return {
      ok: true,
      provider: "billplz",
      billId,
      outcome,
      amountSen: null,
      paidAt: parsedPaidAt.iso,
      eventKey: `billplz:${billId}:${paidRaw}:${paidAtRaw}`,
      rawPayload,
    };
  }
}
