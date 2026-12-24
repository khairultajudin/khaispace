// Local-development stand-in for Billplz. It never talks to the network and is refused anywhere except
// http://localhost, so it can not run on Preview or Production by accident.
// createBill returns a fake bill; verifyCallback uses the real Billplz signature check, so a locally
// signed callback exercises the production code path (see scripts/simulate-billplz-callback.mjs).

import { BillplzAdapter } from "./billplz.ts";
import type {
  CreateBillInput,
  CreateBillResult,
  PaymentAdapter,
  VerifyCallbackResult,
} from "./types.ts";

export const MOCK_DEFAULT_SIGNATURE_KEY = "local-mock-signature-key";

export class MockPaymentAdapter implements PaymentAdapter {
  readonly provider = "billplz" as const; // stored as billplz: the DB CHECK only knows real providers
  readonly mock = true;
  private readonly verifier: BillplzAdapter;

  constructor(signatureKey?: string) {
    this.verifier = new BillplzAdapter({
      baseUrl: "https://mock.invalid/api/v3",
      collectionId: "mock",
      apiKey: "mock",
      signatureKey: signatureKey?.trim() || MOCK_DEFAULT_SIGNATURE_KEY,
    });
  }

  async createBill(input: CreateBillInput): Promise<CreateBillResult> {
    const billId = `mock${input.orderNumber.replace(/[^0-9A-Z]/g, "").toLowerCase()}`;
    return {
      provider: "billplz",
      billId,
      paymentUrl: `https://mock.invalid/bills/${billId}`,
      rawResponse: { id: billId, mock: true, amount: input.amountSen },
    };
  }

  verifyCallback(request: Request): Promise<VerifyCallbackResult> {
    return this.verifier.verifyCallback(request);
  }
}
