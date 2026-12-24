import { BillplzAdapter } from "./billplz.ts";
import { MockPaymentAdapter } from "./mock.ts";
import {
  PaymentProviderError,
  type FetchLike,
  type PaymentAdapter,
} from "./types.ts";

export { BillplzAdapter, type BillplzConfig } from "./billplz.ts";
export { MockPaymentAdapter } from "./mock.ts";
export {
  PaymentProviderError,
  type CallbackOutcome,
  type CreateBillInput,
  type CreateBillResult,
  type FetchLike,
  type FetchLikeInit,
  type FetchLikeResponse,
  type PaymentAdapter,
  type PaymentProviderId,
  type VerifyCallbackResult,
} from "./types.ts";

export interface PaymentEnv {
  SITE_BASE_URL?: string;
  PAYMENT_PROVIDER?: string;
  BILLPLZ_BASE_URL?: string;
  BILLPLZ_COLLECTION_ID?: string;
  BILLPLZ_API_KEY?: string;
  BILLPLZ_SIGNATURE_KEY?: string;
}

export interface CreatePaymentAdapterOptions {
  fetchImpl?: FetchLike;
}

export function createPaymentAdapter(
  env: PaymentEnv,
  opts?: CreatePaymentAdapterOptions,
): PaymentAdapter {
  const provider = (env.PAYMENT_PROVIDER?.trim() || "billplz").toLowerCase();

  if (provider === "mock") {
    // Local development only: refuse anywhere but http://localhost so it can never run on a deployed site.
    if (!/^http:\/\/localhost(:\d+)?(\/|$)/.test(env.SITE_BASE_URL?.trim() ?? "")) {
      throw new PaymentProviderError("billplz", "The mock payment provider only runs on http://localhost");
    }
    return new MockPaymentAdapter(env.BILLPLZ_SIGNATURE_KEY);
  }

  if (provider === "billplz") {
    const missing: string[] = [];
    const baseUrl = env.BILLPLZ_BASE_URL?.trim() ?? "";
    const collectionId = env.BILLPLZ_COLLECTION_ID?.trim() ?? "";
    const apiKey = env.BILLPLZ_API_KEY?.trim() ?? "";
    const signatureKey = env.BILLPLZ_SIGNATURE_KEY?.trim() ?? "";

    if (!baseUrl) missing.push("BILLPLZ_BASE_URL");
    if (!collectionId) missing.push("BILLPLZ_COLLECTION_ID");
    if (!apiKey) missing.push("BILLPLZ_API_KEY");
    if (!signatureKey) missing.push("BILLPLZ_SIGNATURE_KEY");

    if (missing.length > 0) {
      throw new PaymentProviderError(
        "billplz",
        `Missing Billplz configuration: ${missing.join(", ")}`,
      );
    }

    return new BillplzAdapter({
      baseUrl,
      collectionId,
      apiKey,
      signatureKey,
      fetchImpl: opts?.fetchImpl,
    });
  }

  if (provider === "stripe") {
    throw new PaymentProviderError("stripe", "Payment provider 'stripe' is not implemented yet");
  }

  throw new Error(`Unsupported payment provider: ${provider}`);
}
