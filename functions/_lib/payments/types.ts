// Provider-neutral payment contract (Tiket 2). Runtime-neutral: no Workers-only or Node-only types,
// so it type-checks under both tsconfig.json (tests) and tsconfig.functions.json (Pages Functions).

export type PaymentProviderId = "billplz" | "stripe";

export interface FetchLikeInit {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}

export interface FetchLikeResponse {
  ok: boolean;
  status: number;
  text(): Promise<string>;
}

export type FetchLike = (input: string, init?: FetchLikeInit) => Promise<FetchLikeResponse>;

export interface CreateBillInput {
  orderId: string; // orders.id (UUID)
  orderNumber: string; // orders.order_number, e.g. KS-261220-AB12CD
  amountSen: number; // integer > 0, always computed on the server
  currency: "MYR";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  description: string; // <= 200 chars, no personal data beyond the order number
  callbackUrl: string; // https://<site>/api/webhooks/billplz
  redirectUrl: string; // https://<site>/order-status?order=<orderNumber>&t=<statusToken>
}

export interface CreateBillResult {
  provider: PaymentProviderId;
  billId: string;
  paymentUrl: string; // https only
  rawResponse: Record<string, unknown>; // stored as payment_events.raw_payload_json (bill_created)
}

export type CallbackOutcome = "paid" | "failed";

export type VerifyCallbackResult =
  | {
      ok: true;
      provider: PaymentProviderId;
      billId: string;
      outcome: CallbackOutcome;
      amountSen: number | null; // integer on POST callback, null on GET redirect
      paidAt: string | null; // ISO-8601 UTC
      eventKey: string; // idempotency key, e.g. billplz:<billId>:<paid>:<paidAtRaw>
      rawPayload: Record<string, string>;
    }
  | {
      ok: false;
      provider: PaymentProviderId;
      reason: "missing_signature" | "bad_signature" | "malformed_payload";
      rawPayload: Record<string, string>;
    };

export interface PaymentAdapter {
  readonly provider: PaymentProviderId;
  /** True only for the local-development stand-in; never set on a real provider. */
  readonly mock?: boolean;
  createBill(input: CreateBillInput): Promise<CreateBillResult>;
  /** Verifies a server-to-server callback (or redirect query). Never throws on bad input; returns ok:false. */
  verifyCallback(request: Request): Promise<VerifyCallbackResult>;
}

export class PaymentProviderError extends Error {
  readonly provider: PaymentProviderId;
  readonly status: number | null;
  constructor(provider: PaymentProviderId, message: string, status: number | null = null) {
    super(message);
    this.name = "PaymentProviderError";
    this.provider = provider;
    this.status = status;
  }
}
