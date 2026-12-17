// Cloud-first Expense Receipt Vault & Invoice Store persistence for MK Venture
// Primary: Supabase Storage ('mk-venture-receipts' private bucket) + public.mk_venture_store
// Fallback: Browser IndexedDB (offline / pre-migration safety net)

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { DriveSyncConfig, InvoiceStore } from "./types";

const DB_NAME = "khai_hub_expense_receipts_db";
const STORE_NAME = "receipt_files";
const DB_VERSION = 1;

export const SUPABASE_RECEIPT_BUCKET = "mk-venture-receipts";
export const SUPABASE_STORE_TABLE = "mk_venture_store";
export const SUPABASE_PREFIX = "sb:";
export const GDRIVE_PREFIX = "gd:";

export const GDRIVE_MK_VENTURE_LINKS = {
  root: "https://drive.google.com/drive/folders/1r3wRuyHBTtBnlm_iAzPty56-LJI7dyEg",
  ssm: "https://drive.google.com/drive/folders/1z6n1S2dZ90XfYM7QRoBNukqxuV2_h-Tr",
  year2026: "https://drive.google.com/drive/folders/1PNzmHiUOxP-Siq36Z4I3mk4cCjbOsJ_v",
  invoices2026: "https://drive.google.com/drive/folders/14vPd_swUANI95VEKlCD-UY3Z3h7i4RQ7",
  receipts2026: "https://drive.google.com/drive/folders/1s6B3iTUuQtqGl7ZBgkKOZB9Gp1VNgCMa",
  quotations2026: "https://drive.google.com/drive/folders/10j6FIIySbMO_9VqKSQ4gYN2O6auUvIu5",
  expenses2026: "https://drive.google.com/drive/folders/1kLGAfkdtdxLfRUwMgc9BjRi_wHSPWjaR",
  bankM2u2026: "https://drive.google.com/drive/folders/1MTol-LsokQKFQzgKSu1Pc1Oe0eZohdEQ",
} as const;

export interface StoredReceiptFile {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string; // Signed HTTPS URL (Supabase), Drive preview URL, or data: URL (IndexedDB)
  uploadedAt: string;
  storage?: "supabase" | "gdrive" | "local";
  webViewLink?: string;
}

export interface DriveRemoteFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  createdAt: string;
  updatedAt: string;
  webViewLink: string;
  previewUrl: string;
  downloadUrl: string;
}

export interface UploadReceiptResult {
  id: string;
  name: string;
  type: string;
  storage: "supabase" | "local";
  driveFileId?: string;
  driveWebUrl?: string;
  notice?: string;
}

export function isSupabaseReceiptId(id?: string): boolean {
  return Boolean(id && id.startsWith(SUPABASE_PREFIX));
}

export function isGoogleDriveReceiptId(id?: string): boolean {
  return Boolean(id && id.startsWith(GDRIVE_PREFIX));
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB tidak disokong pada pelayar ini."));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveReceiptFile(file: StoredReceiptFile): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(file);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function uploadReceiptFile(
  expenseId: string,
  file: File
): Promise<UploadReceiptResult> {
  const contentType = file.type || "application/octet-stream";

  // 1. Try Supabase Cloud Storage first
  try {
    const supabase = getSupabaseBrowserClient();
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    if (userId) {
      const storagePath = `${userId}/${expenseId}/${Date.now()}-${sanitizeFileName(file.name)}`;
      const { error } = await supabase.storage
        .from(SUPABASE_RECEIPT_BUCKET)
        .upload(storagePath, file, {
          contentType,
          upsert: true,
        });

      if (!error) {
        return {
          id: `${SUPABASE_PREFIX}${storagePath}`,
          name: file.name,
          type: contentType,
          storage: "supabase",
        };
      }

      // Fall through to local IndexedDB with helpful notice
      const fallbackDataUrl = await fileToDataUrl(file);
      const localId = `rcp-file-${expenseId}-${Date.now()}`;
      await saveReceiptFile({
        id: localId,
        name: file.name,
        type: contentType,
        size: file.size,
        dataUrl: fallbackDataUrl,
        uploadedAt: new Date().toISOString(),
        storage: "local",
      });
      return {
        id: localId,
        name: file.name,
        type: contentType,
        storage: "local",
        notice: `Disimpan setempat buat sementara (Supabase bucket '${SUPABASE_RECEIPT_BUCKET}' belum aktif: ${error.message}).`,
      };
    }
  } catch {
    // Supabase unavailable or not signed in -> fallback below
  }

  // 2. Fallback to IndexedDB
  const dataUrl = await fileToDataUrl(file);
  const fileId = `rcp-file-${expenseId}-${Date.now()}`;
  await saveReceiptFile({
    id: fileId,
    name: file.name,
    type: contentType,
    size: file.size,
    dataUrl,
    uploadedAt: new Date().toISOString(),
    storage: "local",
  });
  return {
    id: fileId,
    name: file.name,
    type: contentType,
    storage: "local",
    notice: "Sila log masuk Supabase untuk simpan terus ke Cloud Storage.",
  };
}

export async function getReceiptFile(
  id: string,
  fallbackMeta?: { name?: string; type?: string; driveWebUrl?: string }
): Promise<StoredReceiptFile | null> {
  if (isGoogleDriveReceiptId(id)) {
    const driveId = id.slice(GDRIVE_PREFIX.length);
    const inferredName = fallbackMeta?.name || "resit-google-drive";
    const inferredType =
      fallbackMeta?.type ||
      (inferredName.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg");
    return {
      id,
      name: inferredName,
      type: inferredType,
      size: 0,
      dataUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      webViewLink: fallbackMeta?.driveWebUrl || `https://drive.google.com/file/d/${driveId}/view`,
      uploadedAt: new Date().toISOString(),
      storage: "gdrive",
    };
  }

  if (isSupabaseReceiptId(id)) {
    const storagePath = id.slice(SUPABASE_PREFIX.length);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.storage
        .from(SUPABASE_RECEIPT_BUCKET)
        .createSignedUrl(storagePath, 3600);

      if (error || !data?.signedUrl) {
        return null;
      }

      const inferredName =
        fallbackMeta?.name || storagePath.split("/").pop() || "resit";
      const inferredType =
        fallbackMeta?.type ||
        (inferredName.toLowerCase().endsWith(".pdf")
          ? "application/pdf"
          : "image/jpeg");

      return {
        id,
        name: inferredName,
        type: inferredType,
        size: 0,
        dataUrl: data.signedUrl,
        uploadedAt: new Date().toISOString(),
        storage: "supabase",
      };
    } catch {
      return null;
    }
  }

  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => {
      const res = req.result as StoredReceiptFile | undefined;
      resolve(res ? { ...res, storage: "local" } : null);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteReceiptFile(id: string): Promise<void> {
  if (isGoogleDriveReceiptId(id)) {
    // Keep original file safe in Google Drive 7-year archive; only unlink from Hub record
    return;
  }

  if (isSupabaseReceiptId(id)) {
    const storagePath = id.slice(SUPABASE_PREFIX.length);
    const supabase = getSupabaseBrowserClient();
    await supabase.storage.from(SUPABASE_RECEIPT_BUCKET).remove([storagePath]);
    return;
  }

  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// --- Supabase DB sync for MK Venture InvoiceStore ---

export type CloudSyncState = "checking" | "synced" | "saving" | "local_only" | "needs_sql";

interface RawSupabaseStoreRow {
  payload?: Partial<InvoiceStore>;
  updated_at?: string;
}

export async function loadInvoiceStoreFromSupabase(): Promise<{
  store: Partial<InvoiceStore> | null;
  status: CloudSyncState;
}> {
  try {
    const supabase = getSupabaseBrowserClient();
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;
    if (!userId) {
      return { store: null, status: "local_only" };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from(SUPABASE_STORE_TABLE)
      .select("payload, updated_at")
      .eq("user_id", userId)
      .eq("store_key", "default")
      .maybeSingle();

    if (error) {
      const msg = String(error.message || "").toLowerCase();
      if (msg.includes("does not exist") || msg.includes("could not find") || error.code === "42P01") {
        return { store: null, status: "needs_sql" };
      }
      return { store: null, status: "local_only" };
    }

    const row = data as RawSupabaseStoreRow | null;
    return {
      store: row?.payload ?? null,
      status: "synced",
    };
  } catch {
    return { store: null, status: "local_only" };
  }
}

export async function saveInvoiceStoreToSupabase(
  store: InvoiceStore
): Promise<CloudSyncState> {
  try {
    const supabase = getSupabaseBrowserClient();
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;
    if (!userId) {
      return "local_only";
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from(SUPABASE_STORE_TABLE)
      .upsert(
        {
          user_id: userId,
          store_key: "default",
          payload: store,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,store_key" }
      );

    if (error) {
      const msg = String(error.message || "").toLowerCase();
      if (msg.includes("does not exist") || msg.includes("could not find") || error.code === "42P01") {
        return "needs_sql";
      }
      return "local_only";
    }

    return "synced";
  } catch {
    return "local_only";
  }
}

// --- Two-Way Google Drive Sync via Apps Script Web App ---

export async function pushFileToGoogleDrive(
  config: DriveSyncConfig,
  file: File,
  customFileName?: string,
  folderId?: string
): Promise<{ ok: boolean; fileId?: string; webViewLink?: string; error?: string }> {
  const url = config.webhookUrl?.trim();
  const token = config.syncToken?.trim();
  if (!url || !token) {
    return { ok: false, error: "Tetapan Google Drive Auto-Sync belum diisi." };
  }
  try {
    const dataUrl = await fileToDataUrl(file);
    const commaIdx = dataUrl.indexOf(",");
    const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;

    // Use text/plain to avoid CORS preflight (OPTIONS) on Google Apps Script Web Apps
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        token,
        action: "upload",
        fileName: customFileName || file.name,
        mimeType: file.type || "application/octet-stream",
        base64,
        ...(folderId ? { folderId } : {}),
      }),
    });

    const data = (await res.json()) as {
      ok?: boolean;
      fileId?: string;
      webViewLink?: string;
      error?: string;
    };

    if (!data.ok || !data.fileId) {
      return { ok: false, error: data.error || "Gagal muat naik ke Google Drive." };
    }
    return { ok: true, fileId: data.fileId, webViewLink: data.webViewLink };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export async function listGoogleDriveExpenseFiles(
  config: DriveSyncConfig
): Promise<{ ok: boolean; files: DriveRemoteFile[]; error?: string }> {
  const url = config.webhookUrl?.trim();
  const token = config.syncToken?.trim();
  if (!url || !token) {
    return { ok: false, files: [], error: "Sila masukkan Web App URL & Token terlebih dahulu." };
  }
  try {
    // Token must never appear in the URL (query strings leak via logs,
    // browser history and referrers). Use text/plain without custom headers
    // to avoid CORS preflight (OPTIONS) on Google Apps Script Web Apps;
    // the token is sent in the POST JSON body.
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({ token, action: "list" }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      files?: DriveRemoteFile[];
      error?: string;
    };
    if (!data.ok) {
      return { ok: false, files: [], error: data.error || "Gagal membaca folder Google Drive." };
    }
    return { ok: true, files: Array.isArray(data.files) ? data.files : [] };
  } catch (err) {
    return { ok: false, files: [], error: String(err) };
  }
}
