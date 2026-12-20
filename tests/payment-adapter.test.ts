import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import { BillplzAdapter } from "../functions/_lib/payments/billplz.ts";
import { createPaymentAdapter } from "../functions/_lib/payments/index.ts";
import {
  PaymentProviderError,
  type CreateBillInput,
  type FetchLike,
} from "../functions/_lib/payments/types.ts";

const TEST_SIGNATURE_KEY = "S-test-signature-key-123";
const TEST_API_KEY = "secret-billplz-api-key-do-not-leak";
const TEST_BASE_URL = "https://www.billplz-sandbox.com/api/v3";
const TEST_COLLECTION_ID = "col_abc123";

function compareAsciiCaseInsensitive(a: string, b: string): number {
  const al = a.toLowerCase();
  const bl = b.toLowerCase();
  if (al < bl) return -1;
  if (al > bl) return 1;
  return 0;
}

function signPostPayload(fields: Record<string, string>, key = TEST_SIGNATURE_KEY): string {
  const source = Object.entries(fields)
    .filter(([k]) => k !== "x_signature")
    .map(([k, v]) => `${k}${v}`)
    .sort(compareAsciiCaseInsensitive)
    .join("|");
  return createHmac("sha256", key).update(source, "utf8").digest("hex");
}

function signGetRedirect(fields: Record<string, string>, key = TEST_SIGNATURE_KEY): string {
  const source = Object.entries(fields)
    .filter(([k]) => k !== "x_signature")
    .map(([k, v]) => `billplz${k}${v}`)
    .sort(compareAsciiCaseInsensitive)
    .join("|");
  return createHmac("sha256", key).update(source, "utf8").digest("hex");
}

function makeAdapter(overrides?: {
  baseUrl?: string;
  collectionId?: string;
  apiKey?: string;
  signatureKey?: string;
  fetchImpl?: FetchLike;
}): BillplzAdapter {
  const unexpectedFetch: FetchLike = async () => {
    throw new Error("Unexpected network fetch during unit test");
  };
  return new BillplzAdapter({
    baseUrl: overrides?.baseUrl ?? TEST_BASE_URL,
    collectionId: overrides?.collectionId ?? TEST_COLLECTION_ID,
    apiKey: overrides?.apiKey ?? TEST_API_KEY,
    signatureKey: overrides?.signatureKey ?? TEST_SIGNATURE_KEY,
    fetchImpl: overrides?.fetchImpl ?? unexpectedFetch,
  });
}

function sampleBillInput(overrides?: Partial<CreateBillInput>): CreateBillInput {
  return {
    orderId: "00000000-0000-4000-8000-000000000001",
    orderNumber: "KS-261220-AB12CD",
    amountSen: 4990,
    currency: "MYR",
    customerName: "Ahmad Khairul",
    customerEmail: "ahmad@example.com",
    customerPhone: "+60123456789",
    description: "Pesanan KhaiSpace KS-261220-AB12CD",
    callbackUrl: "https://khaispace.com/api/webhooks/billplz",
    redirectUrl: "https://khaispace.com/order-status?order=KS-261220-AB12CD&t=tok123",
    ...overrides,
  };
}

function makePostCallbackRequest(
  fields: Record<string, string>,
  signature?: string | null,
): Request {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(fields)) {
    params.append(k, v);
  }
  if (signature !== undefined && signature !== null) {
    params.append("x_signature", signature);
  }
  return new Request("https://khaispace.com/api/webhooks/billplz", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });
}

test("verifyCallback accepts official Billplz GET redirect vector with extra app query params", async () => {
  const adapter = makeAdapter({ signatureKey: "S-s7b4yWpp9h7rrkNM1i3Z_g" });
  const req = new Request(
    "https://khaispace.com/order-status?order=KS-261220-AB12CD&t=tok123" +
      "&billplz[id]=zq0tm2wc&billplz[paid]=true" +
      "&billplz[paid_at]=2018-09-27%2015%3A15%3A09%20%2B0800" +
      "&billplz[x_signature]=4aab095fe5a39b1d534500988f9a0cb085cd1b6d5bbb55dd4e02ea6fa102b47b",
    { method: "GET" },
  );

  const result = await adapter.verifyCallback(req);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.provider, "billplz");
    assert.equal(result.billId, "zq0tm2wc");
    assert.equal(result.outcome, "paid");
    assert.equal(result.amountSen, null);
    assert.equal(result.paidAt, "2018-09-27T07:15:09.000Z");
    assert.equal(result.eventKey, "billplz:zq0tm2wc:true:2018-09-27 15:15:09 +0800");
    assert.equal("order" in result.rawPayload, false);
    assert.equal("t" in result.rawPayload, false);
    assert.equal(result.rawPayload["billplz[id]"], "zq0tm2wc");
  }
});

test("verifyCallback handles unpaid GET redirect with empty paid_at", async () => {
  const adapter = makeAdapter();
  const fields = {
    id: "bill_unpaid_01",
    paid: "false",
    paid_at: "",
  };
  const sig = signGetRedirect(fields);
  const qs = new URLSearchParams({
    order: "KS-261220-AB12CD",
    "billplz[id]": fields.id,
    "billplz[paid]": fields.paid,
    "billplz[paid_at]": fields.paid_at,
    "billplz[x_signature]": sig,
  });
  const req = new Request(`https://khaispace.com/order-status?${qs.toString()}`, {
    method: "GET",
  });

  const result = await adapter.verifyCallback(req);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.billId, "bill_unpaid_01");
    assert.equal(result.outcome, "failed");
    assert.equal(result.amountSen, null);
    assert.equal(result.paidAt, null);
    assert.equal(result.eventKey, "billplz:bill_unpaid_01:false:");
  }
});

test("verifyCallback accepts valid POST callback without transaction_id and transaction_status", async () => {
  const adapter = makeAdapter();
  const fields = {
    id: "bp_bill_001",
    collection_id: TEST_COLLECTION_ID,
    paid: "true",
    state: "paid",
    amount: "2500",
    paid_amount: "2500",
    due_at: "2026-12-21",
    email: "ahmad@example.com",
    mobile: "+60123456789",
    name: "Ahmad Khairul",
    url: "https://www.billplz-sandbox.com/bills/bp_bill_001",
    paid_at: "2026-12-20 15:15:09 +0800",
  };
  const sig = signPostPayload(fields);
  const result = await adapter.verifyCallback(makePostCallbackRequest(fields, sig));

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.provider, "billplz");
    assert.equal(result.billId, "bp_bill_001");
    assert.equal(result.outcome, "paid");
    assert.equal(result.amountSen, 2500);
    assert.equal(result.paidAt, "2026-12-20T07:15:09.000Z");
    assert.equal(result.eventKey, "billplz:bp_bill_001:true:2026-12-20 15:15:09 +0800");
  }
});

test("verifyCallback accepts valid POST callback with transaction_id and transaction_status", async () => {
  const adapter = makeAdapter();
  const paidFields = {
    id: "bp_bill_002",
    collection_id: TEST_COLLECTION_ID,
    paid: "true",
    state: "paid",
    amount: "4990",
    paid_amount: "4990",
    due_at: "2026-12-21",
    email: "ahmad@example.com",
    mobile: "",
    name: "Ahmad Khairul",
    url: "https://www.billplz-sandbox.com/bills/bp_bill_002",
    paid_at: "2026-12-20 18:30:00 +0800",
    transaction_id: "TXN99887766",
    transaction_status: "completed",
  };
  const paidSig = signPostPayload(paidFields);
  const paidRes = await adapter.verifyCallback(makePostCallbackRequest(paidFields, paidSig));
  assert.equal(paidRes.ok, true);
  if (paidRes.ok) {
    assert.equal(paidRes.billId, "bp_bill_002");
    assert.equal(paidRes.outcome, "paid");
    assert.equal(paidRes.amountSen, 4990);
    assert.equal(paidRes.paidAt, "2026-12-20T10:30:00.000Z");
  }

  const failedFields = {
    ...paidFields,
    id: "bp_bill_003",
    paid: "false",
    state: "due",
    paid_amount: "0",
    paid_at: "",
    transaction_status: "failed",
  };
  const failedSig = signPostPayload(failedFields);
  const failedRes = await adapter.verifyCallback(makePostCallbackRequest(failedFields, failedSig));
  assert.equal(failedRes.ok, true);
  if (failedRes.ok) {
    assert.equal(failedRes.billId, "bp_bill_003");
    assert.equal(failedRes.outcome, "failed");
    assert.equal(failedRes.amountSen, 4990);
    assert.equal(failedRes.paidAt, null);
    assert.equal(failedRes.eventKey, "billplz:bp_bill_003:false:");
  }
});

test("verifyCallback rejects tampered signature and tampered payload fields", async () => {
  const adapter = makeAdapter();
  const fields = {
    id: "bp_bill_tamper",
    paid: "true",
    amount: "1000",
    paid_amount: "1000",
    paid_at: "2026-12-20 15:15:09 +0800",
  };
  const validSig = signPostPayload(fields);
  const flippedChar = validSig.endsWith("a") ? "b" : "a";
  const badSig = validSig.slice(0, -1) + flippedChar;

  const tamperedSigRes = await adapter.verifyCallback(makePostCallbackRequest(fields, badSig));
  assert.equal(tamperedSigRes.ok, false);
  if (!tamperedSigRes.ok) {
    assert.equal(tamperedSigRes.reason, "bad_signature");
  }

  const tamperedAmountRes = await adapter.verifyCallback(
    makePostCallbackRequest({ ...fields, amount: "100" }, validSig),
  );
  assert.equal(tamperedAmountRes.ok, false);
  if (!tamperedAmountRes.ok) {
    assert.equal(tamperedAmountRes.reason, "bad_signature");
  }

  const badRedirect = new Request(
    "https://khaispace.com/order-status?billplz[id]=zq0tm2wc&billplz[paid]=true" +
      "&billplz[paid_at]=2018-09-27%2015%3A15%3A09%20%2B0800" +
      "&billplz[x_signature]=0000000000000000000000000000000000000000000000000000000000000000",
    { method: "GET" },
  );
  const badRedirectRes = await adapter.verifyCallback(badRedirect);
  assert.equal(badRedirectRes.ok, false);
  if (!badRedirectRes.ok) {
    assert.equal(badRedirectRes.reason, "bad_signature");
  }
});

test("verifyCallback rejects missing or empty signature on POST and GET", async () => {
  const adapter = makeAdapter();
  const fields = {
    id: "bp_bill_nosig",
    paid: "true",
    amount: "1000",
    paid_amount: "1000",
    paid_at: "2026-12-20 15:15:09 +0800",
  };

  const missingPost = await adapter.verifyCallback(makePostCallbackRequest(fields, null));
  assert.equal(missingPost.ok, false);
  if (!missingPost.ok) {
    assert.equal(missingPost.reason, "missing_signature");
  }

  const emptyPost = await adapter.verifyCallback(makePostCallbackRequest(fields, ""));
  assert.equal(emptyPost.ok, false);
  if (!emptyPost.ok) {
    assert.equal(emptyPost.reason, "missing_signature");
  }

  const missingGet = await adapter.verifyCallback(
    new Request("https://khaispace.com/order-status?billplz[id]=zq0tm2wc&billplz[paid]=true", {
      method: "GET",
    }),
  );
  assert.equal(missingGet.ok, false);
  if (!missingGet.ok) {
    assert.equal(missingGet.reason, "missing_signature");
  }
});

test("verifyCallback returns malformed_payload without throwing on invalid payloads", async () => {
  const adapter = makeAdapter();

  const cases: Record<string, string>[] = [
    // Missing id
    { id: "", paid: "true", amount: "1000", paid_amount: "1000", paid_at: "2026-12-20 15:15:09 +0800" },
    // Invalid paid boolean
    { id: "b1", paid: "yes", amount: "1000", paid_amount: "1000", paid_at: "2026-12-20 15:15:09 +0800" },
    // Invalid amount
    { id: "b2", paid: "true", amount: "-100", paid_amount: "1000", paid_at: "2026-12-20 15:15:09 +0800" },
    { id: "b3", paid: "true", amount: "12.50", paid_amount: "1000", paid_at: "2026-12-20 15:15:09 +0800" },
    // Missing amount on POST
    { id: "b4", paid: "true", paid_at: "2026-12-20 15:15:09 +0800" },
    // Invalid paid_amount
    { id: "b5", paid: "true", amount: "1000", paid_amount: "abc", paid_at: "2026-12-20 15:15:09 +0800" },
    // Invalid paid_at date
    { id: "b6", paid: "true", amount: "1000", paid_amount: "1000", paid_at: "not-a-date" },
    { id: "b7", paid: "true", amount: "1000", paid_amount: "1000", paid_at: "2026-02-31 15:15:09 +0800" },
  ];

  for (const fields of cases) {
    const sig = signPostPayload(fields);
    const res = await adapter.verifyCallback(makePostCallbackRequest(fields, sig));
    assert.equal(res.ok, false, `Expected malformed_payload for ${JSON.stringify(fields)}`);
    if (!res.ok) {
      assert.equal(res.reason, "malformed_payload");
    }
  }

  // Unsupported HTTP method
  const putRes = await adapter.verifyCallback(
    new Request("https://khaispace.com/api/webhooks/billplz", { method: "PUT" }),
  );
  assert.equal(putRes.ok, false);
  if (!putRes.ok) {
    assert.equal(putRes.reason, "malformed_payload");
  }

  // Wrong Content-Type (JSON instead of form-urlencoded)
  const jsonRes = await adapter.verifyCallback(
    new Request("https://khaispace.com/api/webhooks/billplz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "b1", paid: "true" }),
    }),
  );
  assert.equal(jsonRes.ok, false);
  if (!jsonRes.ok) {
    assert.equal(jsonRes.reason, "malformed_payload");
  }

  // Duplicate keys (parameter pollution)
  const dupRes = await adapter.verifyCallback(
    new Request("https://khaispace.com/api/webhooks/billplz", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "id=b1&paid=true&paid=false&amount=100&x_signature=abc",
    }),
  );
  assert.equal(dupRes.ok, false);
  if (!dupRes.ok) {
    assert.equal(dupRes.reason, "malformed_payload");
  }
});

test("createBill sends Basic Auth, normalized endpoint, and required Billplz fields", async () => {
  let capturedUrl = "";
  let capturedInit: { method?: string; headers?: Record<string, string>; body?: string } | undefined;

  const mockFetch: FetchLike = async (url, init) => {
    capturedUrl = url;
    capturedInit = init;
    return {
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          id: "8X0I0001",
          collection_id: TEST_COLLECTION_ID,
          paid: false,
          state: "due",
          amount: 4990,
          url: "https://www.billplz-sandbox.com/bills/8X0I0001",
        }),
    };
  };

  const adapter = makeAdapter({
    baseUrl: "https://www.billplz-sandbox.com/api/v3///",
    fetchImpl: mockFetch,
  });

  const result = await adapter.createBill(sampleBillInput());
  assert.equal(capturedUrl, "https://www.billplz-sandbox.com/api/v3/bills");
  assert.equal(capturedInit?.method, "POST");
  assert.equal(
    capturedInit?.headers?.Authorization,
    `Basic ${btoa(`${TEST_API_KEY}:`)}`,
  );

  const sent = new URLSearchParams(capturedInit?.body ?? "");
  assert.equal(sent.get("collection_id"), TEST_COLLECTION_ID);
  assert.equal(sent.get("email"), "ahmad@example.com");
  assert.equal(sent.get("mobile"), "+60123456789");
  assert.equal(sent.get("name"), "Ahmad Khairul");
  assert.equal(sent.get("amount"), "4990");
  assert.equal(sent.get("callback_url"), "https://khaispace.com/api/webhooks/billplz");
  assert.equal(
    sent.get("redirect_url"),
    "https://khaispace.com/order-status?order=KS-261220-AB12CD&t=tok123",
  );
  assert.equal(sent.get("description"), "Pesanan KhaiSpace KS-261220-AB12CD");
  assert.equal(sent.get("reference_1_label"), "Order");
  assert.equal(sent.get("reference_1"), "KS-261220-AB12CD");

  assert.equal(result.provider, "billplz");
  assert.equal(result.billId, "8X0I0001");
  assert.equal(result.paymentUrl, "https://www.billplz-sandbox.com/bills/8X0I0001");
  assert.equal(result.rawResponse.id, "8X0I0001");
});

test("createBill omits mobile when customerPhone is empty", async () => {
  let capturedBody = "";
  const adapter = makeAdapter({
    fetchImpl: async (_url, init) => {
      capturedBody = init?.body ?? "";
      return {
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            id: "8X0I0002",
            url: "https://www.billplz-sandbox.com/bills/8X0I0002",
          }),
      };
    },
  });

  await adapter.createBill(sampleBillInput({ customerPhone: "   " }));
  const sent = new URLSearchParams(capturedBody);
  assert.equal(sent.has("mobile"), false);
});

test("createBill throws PaymentProviderError without leaking API key on non-2xx, network error, or non-https URL", async () => {
  // Non-2xx status
  const err422Adapter = makeAdapter({
    fetchImpl: async () => ({
      ok: false,
      status: 422,
      text: async () => `{"error":"invalid api key ${TEST_API_KEY}"}`,
    }),
  });
  await assert.rejects(
    () => err422Adapter.createBill(sampleBillInput()),
    (err: unknown) => {
      assert.ok(err instanceof PaymentProviderError);
      assert.equal(err.provider, "billplz");
      assert.equal(err.status, 422);
      assert.equal(err.message.includes(TEST_API_KEY), false);
      return true;
    },
  );

  // Network error
  const netErrAdapter = makeAdapter({
    fetchImpl: async () => {
      throw new Error(`connect ECONNREFUSED using ${TEST_API_KEY}`);
    },
  });
  await assert.rejects(
    () => netErrAdapter.createBill(sampleBillInput()),
    (err: unknown) => {
      assert.ok(err instanceof PaymentProviderError);
      assert.equal(err.provider, "billplz");
      assert.equal(err.status, null);
      assert.equal(err.message.includes(TEST_API_KEY), false);
      return true;
    },
  );

  // Non-https payment URL
  const httpUrlAdapter = makeAdapter({
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          id: "8X0I0003",
          url: "http://www.billplz-sandbox.com/bills/8X0I0003",
        }),
    }),
  });
  await assert.rejects(
    () => httpUrlAdapter.createBill(sampleBillInput()),
    (err: unknown) => err instanceof PaymentProviderError && err.provider === "billplz",
  );

  // Malformed response JSON / missing id
  const missingIdAdapter = makeAdapter({
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ url: "https://www.billplz-sandbox.com/bills/no-id" }),
    }),
  });
  await assert.rejects(
    () => missingIdAdapter.createBill(sampleBillInput()),
    (err: unknown) => err instanceof PaymentProviderError && err.provider === "billplz",
  );

  // Invalid input rejected before fetch
  let fetchCalled = false;
  const inputGuardAdapter = makeAdapter({
    fetchImpl: async () => {
      fetchCalled = true;
      return { ok: true, status: 200, text: async () => "{}" };
    },
  });
  await assert.rejects(
    () => inputGuardAdapter.createBill(sampleBillInput({ amountSen: 0 })),
    (err: unknown) => err instanceof PaymentProviderError,
  );
  await assert.rejects(
    () => inputGuardAdapter.createBill(sampleBillInput({ description: "x".repeat(201) })),
    (err: unknown) => err instanceof PaymentProviderError,
  );
  assert.equal(fetchCalled, false);
});

test("createPaymentAdapter defaults to billplz and validates configuration", () => {
  const adapter = createPaymentAdapter(
    {
      BILLPLZ_BASE_URL: TEST_BASE_URL,
      BILLPLZ_COLLECTION_ID: TEST_COLLECTION_ID,
      BILLPLZ_API_KEY: TEST_API_KEY,
      BILLPLZ_SIGNATURE_KEY: TEST_SIGNATURE_KEY,
    },
    {
      fetchImpl: async () => ({ ok: true, status: 200, text: async () => "{}" }),
    },
  );
  assert.equal(adapter.provider, "billplz");

  assert.throws(
    () =>
      createPaymentAdapter({
        PAYMENT_PROVIDER: "billplz",
        BILLPLZ_BASE_URL: TEST_BASE_URL,
        BILLPLZ_API_KEY: TEST_API_KEY,
      }),
    (err: unknown) => {
      assert.ok(err instanceof PaymentProviderError);
      assert.equal(err.message.includes(TEST_API_KEY), false);
      return true;
    },
  );

  assert.throws(
    () => createPaymentAdapter({ PAYMENT_PROVIDER: "stripe" }),
    (err: unknown) => err instanceof PaymentProviderError && err.provider === "stripe",
  );

  assert.throws(() => createPaymentAdapter({ PAYMENT_PROVIDER: "unknown-gateway" }));
});

test("static guard: no file outside functions/_lib/payments/billplz.ts calls fetch to Billplz", () => {
  const repoRoot = path.resolve(process.cwd());
  const allowedFile = path.resolve(repoRoot, "functions", "_lib", "payments", "billplz.ts");
  const scanDirs = [path.join(repoRoot, "functions"), path.join(repoRoot, "src")];
  const codeExts = new Set([".ts", ".tsx", ".js", ".mjs", ".cjs"]);

  function collectFiles(dir: string, out: string[] = []): string[] {
    for (const entry of readdirSync(dir)) {
      const full = path.join(dir, entry);
      const st = statSync(full);
      if (st.isDirectory()) {
        collectFiles(full, out);
      } else if (codeExts.has(path.extname(entry))) {
        out.push(full);
      }
    }
    return out;
  }

  const offenders: string[] = [];
  for (const dir of scanDirs) {
    for (const file of collectFiles(dir)) {
      if (path.resolve(file) === allowedFile) continue;
      const content = readFileSync(file, "utf8");
      const hasBillplzUrl = /billplz(?:-sandbox)?\.com\/api/i.test(content);
      const hasBillplzFetch =
        /\bfetch\s*\(/i.test(content) && /\b(?:billplz|BILLPLZ_BASE_URL)\b/i.test(content);
      if (hasBillplzUrl || hasBillplzFetch) {
        offenders.push(path.relative(repoRoot, file));
      }
    }
  }

  assert.deepEqual(
    offenders,
    [],
    `Only functions/_lib/payments/billplz.ts may call Billplz API; found: ${offenders.join(", ")}`,
  );
});
