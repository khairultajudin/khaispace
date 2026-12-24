// Bindings and vars for khaispace.com Pages Functions.
// Secrets are declared here as types only; their values live in Pages Secrets or .dev.vars.
export interface Env {
  DB: D1Database;
  UPLOADS_BUCKET?: R2Bucket; // optional: not bound on Preview until R2 is enabled
  DIGITAL_ASSETS_BUCKET?: R2Bucket;
  SITE_BASE_URL: string;
  PAYMENT_PROVIDER: string;
  BILLPLZ_BASE_URL: string;
  BILLPLZ_COLLECTION_ID?: string;
  BILLPLZ_API_KEY?: string;
  BILLPLZ_SIGNATURE_KEY?: string;
}
