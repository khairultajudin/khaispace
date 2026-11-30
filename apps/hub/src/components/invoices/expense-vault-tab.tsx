"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Cloud,
  Download,
  ExternalLink,
  Eye,
  FileUp,
  FolderArchive,
  HardDrive,
  Link2,
  Plus,
  RefreshCw,
  Settings2,
  Trash2,
  X,
} from "lucide-react";
import { DriveSyncConfig, Expense, fmtDate, fmtRM } from "./types";
import {
  DriveRemoteFile,
  GDRIVE_MK_VENTURE_LINKS,
  GDRIVE_PREFIX,
  StoredReceiptFile,
  deleteReceiptFile,
  getReceiptFile,
  isGoogleDriveReceiptId,
  isSupabaseReceiptId,
  listGoogleDriveExpenseFiles,
  pushFileToGoogleDrive,
  uploadReceiptFile,
} from "./receipt-vault-db";

interface ExpenseVaultTabProps {
  expenses: Expense[];
  filteredExpenses: Expense[];
  driveSync?: DriveSyncConfig;
  onUpdateDriveSync: (config: DriveSyncConfig) => void;
  onAttachReceipt: (
    expenseId: string,
    meta: { id: string; name: string; type: string; driveFileId?: string; driveWebUrl?: string }
  ) => void;
  onAttachReceiptsBatch: (
    entries: Array<{
      expenseId: string;
      id: string;
      name: string;
      type: string;
      driveFileId?: string;
      driveWebUrl?: string;
    }>
  ) => void;
  onRemoveReceipt: (expenseId: string) => void;
  onAddExpense: (exp: Expense) => void;
}

const EXPENSE_CATEGORIES = [
  "Materials & Components",
  "API / AI Subscription",
  "Utilities & Internet",
  "Home Loan / Office",
  "Postage & Shipping",
  "Software & Tools",
  "Marketing & Ads",
  "Transport & Fuel",
  "Operating & Tools / General Expense",
  "Professional Fees / SSM",
];

export function ExpenseVaultTab({
  expenses,
  filteredExpenses,
  driveSync,
  onUpdateDriveSync,
  onAttachReceipt,
  onAttachReceiptsBatch,
  onRemoveReceipt,
  onAddExpense,
}: ExpenseVaultTabProps) {
  const [previewFile, setPreviewFile] = useState<{ exp: Expense; file: StoredReceiptFile } | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDriveConfig, setShowDriveConfig] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [vaultNotice, setVaultNotice] = useState<string | null>(null);

  // Two-way Google Drive sync state
  const [webhookInput, setWebhookInput] = useState(driveSync?.webhookUrl || "");
  const [tokenInput, setTokenInput] = useState(driveSync?.syncToken || "");
  const [driveFiles, setDriveFiles] = useState<DriveRemoteFile[]>([]);
  const [loadingDrive, setLoadingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [linkTargetByDriveId, setLinkTargetByDriveId] = useState<Record<string, string>>({});
  const [pendingDriveFile, setPendingDriveFile] = useState<DriveRemoteFile | null>(null);

  const isDriveConfigured = Boolean(driveSync?.webhookUrl?.trim() && driveSync?.syncToken?.trim());

  const linkedDriveIds = useMemo(() => {
    const set = new Set<string>();
    for (const e of expenses) {
      if (e.drive_file_id) set.add(e.drive_file_id);
      if (e.receipt_file_id && isGoogleDriveReceiptId(e.receipt_file_id)) {
        set.add(e.receipt_file_id.slice(GDRIVE_PREFIX.length));
      }
    }
    return set;
  }, [expenses]);

  // Add Expense form state
  const todayIso = new Date().toISOString().slice(0, 10);
  const [expDate, setExpDate] = useState(todayIso);
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Maybank M2U");
  const [desc, setDesc] = useState("");
  const [taxDeductible, setTaxDeductible] = useState(true);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const withReceiptCount = useMemo(
    () => expenses.filter((e) => Boolean(e.receipt_file_id)).length,
    [expenses]
  );
  const receiptPct = expenses.length > 0 ? Math.round((withReceiptCount / expenses.length) * 100) : 0;

  const handleFileUpload = async (exp: Expense, file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      alert("Saiz fail maksimum ialah 10 MB.");
      return;
    }
    setUploadingId(exp.id);
    setVaultNotice(null);
    try {
      const uploaded = await uploadReceiptFile(exp.id, file);
      let driveFileId: string | undefined;
      let driveWebUrl: string | undefined;
      const notices: string[] = [];
      if (uploaded.notice) notices.push(uploaded.notice);

      if (isDriveConfigured && driveSync) {
        const safeRecipient = exp.recipient_name.replace(/[^a-zA-Z0-9 _-]/g, "").slice(0, 40).trim();
        const driveName = `${exp.expense_date} - ${safeRecipient || exp.expense_number} - ${file.name}`;
        const driveRes = await pushFileToGoogleDrive(driveSync, file, driveName);
        if (driveRes.ok && driveRes.fileId) {
          driveFileId = driveRes.fileId;
          driveWebUrl = driveRes.webViewLink;
          notices.push("Auto-sync ke Google Drive berjaya.");
        } else if (driveRes.error) {
          notices.push(`Supabase berjaya, tetapi sync Drive gagal: ${driveRes.error}`);
        }
      }

      if (notices.length > 0) setVaultNotice(notices.join(" "));
      onAttachReceipt(exp.id, {
        id: uploaded.id,
        name: uploaded.name,
        type: uploaded.type,
        driveFileId,
        driveWebUrl,
      });
    } catch (err) {
      alert(`Gagal menyimpan resit: ${String(err)}`);
    } finally {
      setUploadingId(null);
    }
  };

  const handleSaveDriveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateDriveSync({
      webhookUrl: webhookInput.trim(),
      syncToken: tokenInput.trim(),
    });
    setVaultNotice("Tetapan Auto-Sync Google Drive disimpan ke Supabase Cloud.");
    setShowDriveConfig(false);
  };

  const handleFetchDriveFiles = async () => {
    if (!driveSync || !isDriveConfigured) {
      setShowDriveConfig(true);
      return;
    }
    setLoadingDrive(true);
    setDriveError(null);
    const res = await listGoogleDriveExpenseFiles(driveSync);
    setLoadingDrive(false);
    if (!res.ok) {
      setDriveError(res.error || "Gagal membaca Google Drive.");
      return;
    }
    setDriveFiles(res.files);

    // Auto-match filenames containing EXP code (e.g. EXP2610032) or exact date + vendor
    const unlinkedExpenses = expenses.filter((e) => !e.receipt_file_id);
    const byExpCode = new Map(
      unlinkedExpenses.map((e) => [e.expense_number.toUpperCase(), e.id])
    );
    const autoMap: Record<string, string> = {};
    const usedExpIds = new Set<string>();

    for (const df of res.files) {
      if (linkedDriveIds.has(df.id)) continue;
      const codeMatch = df.name.toUpperCase().match(/\bEXP\d{6,8}\b/);
      if (codeMatch) {
        const matchedId = byExpCode.get(codeMatch[0]);
        if (matchedId && !usedExpIds.has(matchedId)) {
          autoMap[df.id] = matchedId;
          usedExpIds.add(matchedId);
          continue;
        }
      }
      // Fallback: match YYYY-MM-DD date in filename if unique unlinked expense on that date
      const dateMatch = df.name.match(/\b(202\d-\d{2}-\d{2})\b/);
      if (dateMatch) {
        const sameDate = unlinkedExpenses.filter(
          (e) => e.expense_date === dateMatch[1] && !usedExpIds.has(e.id)
        );
        if (sameDate.length === 1) {
          autoMap[df.id] = sameDate[0].id;
          usedExpIds.add(sameDate[0].id);
        }
      }
    }

    if (Object.keys(autoMap).length > 0) {
      setLinkTargetByDriveId((prev) => ({ ...prev, ...autoMap }));
    }
  };

  const readyToAutoLink = useMemo(() => {
    return driveFiles.filter(
      (df) => !linkedDriveIds.has(df.id) && Boolean(linkTargetByDriveId[df.id])
    );
  }, [driveFiles, linkedDriveIds, linkTargetByDriveId]);

  const handleAutoLinkAllMatches = () => {
    const entries = readyToAutoLink.map((df) => ({
      expenseId: linkTargetByDriveId[df.id],
      id: `${GDRIVE_PREFIX}${df.id}`,
      name: df.name,
      type: df.mimeType,
      driveFileId: df.id,
      driveWebUrl: df.webViewLink,
    }));
    if (entries.length === 0) return;
    onAttachReceiptsBatch(entries);
    setVaultNotice(`${entries.length} resit dari Google Drive telah dipautkan secara automatik!`);
  };

  const handleLinkDriveFileToExpense = (df: DriveRemoteFile) => {
    const targetExpId = linkTargetByDriveId[df.id];
    if (!targetExpId) return;
    onAttachReceipt(targetExpId, {
      id: `${GDRIVE_PREFIX}${df.id}`,
      name: df.name,
      type: df.mimeType,
      driveFileId: df.id,
      driveWebUrl: df.webViewLink,
    });
    setVaultNotice(`Resit "${df.name}" dari Google Drive telah dipautkan ke rekod kos.`);
  };

  const handleCreateExpenseFromDrive = (df: DriveRemoteFile) => {
    setPendingDriveFile(df);
    setPendingFile(null);
    setRecipient(df.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 60));
    setDesc(`Diimport dari Google Drive (${df.name})`);
    setShowAddModal(true);
  };

  const handleViewReceipt = async (exp: Expense) => {
    if (!exp.receipt_file_id) return;
    const stored = await getReceiptFile(exp.receipt_file_id, {
      name: exp.receipt_file_name,
      type: exp.receipt_file_type,
      driveWebUrl: exp.drive_web_url,
    });
    if (!stored) {
      alert("Fail resit tidak ditemui di Supabase Storage / Google Drive. Sila muat naik semula.");
      return;
    }
    setPreviewFile({ exp, file: stored });
  };

  const handleDeleteReceipt = async (exp: Expense) => {
    if (exp.receipt_file_id) {
      await deleteReceiptFile(exp.receipt_file_id).catch(() => { });
    }
    onRemoveReceipt(exp.id);
  };

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!recipient.trim() || !Number.isFinite(amt) || amt <= 0) return;

    const mm = expDate.slice(5, 7);
    const yy = expDate.slice(2, 4);
    const nextSeq = expenses.length + 1;
    const expId = `exp-${Date.now()}`;
    const expNo = `EXP${yy}${mm}${String(nextSeq).padStart(3, "0")}`;

    let receiptMeta: {
      id?: string;
      name?: string;
      type?: string;
      driveFileId?: string;
      driveWebUrl?: string;
    } = {};

    if (pendingDriveFile) {
      receiptMeta = {
        id: `${GDRIVE_PREFIX}${pendingDriveFile.id}`,
        name: pendingDriveFile.name,
        type: pendingDriveFile.mimeType,
        driveFileId: pendingDriveFile.id,
        driveWebUrl: pendingDriveFile.webViewLink,
      };
    } else if (pendingFile) {
      const uploaded = await uploadReceiptFile(expId, pendingFile);
      let driveFileId: string | undefined;
      let driveWebUrl: string | undefined;
      if (isDriveConfigured && driveSync) {
        const safeRecipient = recipient.trim().replace(/[^a-zA-Z0-9 _-]/g, "").slice(0, 40);
        const driveRes = await pushFileToGoogleDrive(
          driveSync,
          pendingFile,
          `${expDate} - ${safeRecipient || expNo} - ${pendingFile.name}`
        );
        if (driveRes.ok && driveRes.fileId) {
          driveFileId = driveRes.fileId;
          driveWebUrl = driveRes.webViewLink;
        }
      }
      if (uploaded.notice) {
        setVaultNotice(uploaded.notice);
      }
      receiptMeta = {
        id: uploaded.id,
        name: uploaded.name,
        type: uploaded.type,
        driveFileId,
        driveWebUrl,
      };
    }

    onAddExpense({
      id: expId,
      expense_number: expNo,
      expense_date: expDate,
      category,
      recipient_name: recipient.trim(),
      amount: Number(amt.toFixed(2)),
      payment_method: method,
      description: desc.trim() || undefined,
      receipt_file_id: receiptMeta.id,
      receipt_file_name: receiptMeta.name,
      receipt_file_type: receiptMeta.type,
      drive_file_id: receiptMeta.driveFileId,
      drive_web_url: receiptMeta.driveWebUrl,
      tax_deductible: taxDeductible,
    });

    setShowAddModal(false);
    setRecipient("");
    setAmount("");
    setDesc("");
    setPendingFile(null);
    setPendingDriveFile(null);
  };

  return (
    <div className="space-y-4">
      {/* Receipt Vault Status Banner */}
      <div className="mx-4 mt-4 p-4 rounded-xl border border-[#DCD7CC] bg-[#FAF8F4] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0C2340] text-white flex items-center justify-center shrink-0">
            <FolderArchive className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <div className="font-bold text-[#0C2340]">
              Peti Resit Perbelanjaan (Supabase Cloud + Arkib Google Drive 7 Tahun — ACP 1967)
            </div>
            <div className="text-[#536B85] mt-0.5">
              Muat naik resit PDF / JPG / PNG terus ke <span className="font-semibold text-[#0C2340]">Supabase Storage</span> (sehingga 10 MB/fail) tanpa simpan di PC, dan rujuk arkib rasmi di Google Drive.
            </div>
            {vaultNotice && (
              <div className="mt-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1 inline-block">
                {vaultNotice}
              </div>
            )}
            <div className="mt-2 flex items-center gap-3">
              <div className="w-40 h-2 rounded-full bg-[#E5E0D5] overflow-hidden">
                <div
                  className="h-full bg-[#347A63] rounded-full transition-all"
                  style={{ width: `${receiptPct}%` }}
                />
              </div>
              <span className="font-semibold text-[#0C2340]">
                {withReceiptCount}/{expenses.length} rekod ada resit ({receiptPct}%)
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={handleFetchDriveFiles}
            disabled={loadingDrive}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C8E6D7] bg-[#EBF5F0] hover:bg-[#DCF0E6] text-[#347A63] text-xs font-semibold cursor-pointer transition-colors disabled:opacity-60"
            title="Tarik senarai resit yang dimuat naik ke Google Drive 04_Resit_Perbelanjaan"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingDrive ? "animate-spin" : ""}`} />
            {loadingDrive ? "Menyegerak..." : "Segerak dari Drive"}
          </button>
          <button
            type="button"
            onClick={() => {
              setWebhookInput(driveSync?.webhookUrl || "");
              setTokenInput(driveSync?.syncToken || "");
              setShowDriveConfig((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD7CC] bg-white hover:bg-[#EFECE4] text-[#0C2340] text-xs font-semibold cursor-pointer transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5 text-[#536B85]" />
            {isDriveConfigured ? "Auto-Sync Aktif" : "Setup Auto-Sync"}
          </button>
          <a
            href={GDRIVE_MK_VENTURE_LINKS.expenses2026}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD7CC] bg-white hover:bg-[#EFECE4] text-[#0C2340] text-xs font-semibold transition-colors"
          >
            <HardDrive className="w-3.5 h-3.5 text-[#347A63]" />
            Drive
            <ExternalLink className="w-3 h-3 text-[#536B85]" />
          </a>
          <button
            type="button"
            onClick={() => {
              setPendingDriveFile(null);
              setShowAddModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0C2340] hover:bg-[#17365D] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Kos &amp; Resit
          </button>
        </div>
      </div>

      {/* Two-Way Google Drive Auto-Sync Settings */}
      {showDriveConfig && (
        <form
          onSubmit={handleSaveDriveConfig}
          className="mx-4 p-4 rounded-xl border border-[#DCD7CC] bg-white space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <div className="font-bold text-[#0C2340]">
              Tetapan Auto-Sync 2-Hala Google Drive (Apps Script Web App)
            </div>
            <button
              type="button"
              onClick={() => setShowDriveConfig(false)}
              className="text-[#536B85] hover:text-[#0C2340] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[#536B85]">
            Tampal Web App URL (`/exec`) dan Token Rahsia daripada skrip <code className="font-mono bg-[#FAF8F4] px-1 rounded">mk_venture_drive_sync.gs</code>. Disimpan selamat dalam Supabase peribadi anda.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#0C2340] mb-1">Apps Script Web App URL</label>
              <input
                type="url"
                required
                placeholder="https://script.google.com/macros/s/.../exec"
                value={webhookInput}
                onChange={(e) => setWebhookInput(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-[#DCD7CC] font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#0C2340] mb-1">Token Rahsia (SYNC_TOKEN)</label>
              <input
                type="password"
                required
                placeholder="Token yang anda tetapkan dalam skrip"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-[#DCD7CC] font-mono text-[11px]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowDriveConfig(false)}
              className="px-3 py-1.5 rounded-lg border border-[#DCD7CC] text-[#536B85] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-lg bg-[#0C2340] text-white font-semibold cursor-pointer"
            >
              Simpan Tetapan
            </button>
          </div>
        </form>
      )}

      {/* Google Drive Inbox (Files uploaded directly to Drive -> import/link to Hub) */}
      {(driveError || driveFiles.length > 0) && (
        <div className="mx-4 p-4 rounded-xl border border-[#C8E6D7] bg-[#F7FBF9] space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="font-bold text-[#0C2340] flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-[#347A63]" />
              Fail dalam Google Drive (04_Resit_Perbelanjaan) — {driveFiles.length} fail
            </div>
            <div className="flex items-center gap-2">
              {readyToAutoLink.length > 0 && (
                <button
                  type="button"
                  onClick={handleAutoLinkAllMatches}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#347A63] hover:bg-[#2A6350] text-white text-xs font-semibold cursor-pointer shadow-sm"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  Auto-Paut Semua Padanan ({readyToAutoLink.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setDriveFiles([]);
                  setDriveError(null);
                }}
                className="text-[#536B85] hover:text-[#0C2340] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          {driveError && (
            <div className="text-rose-700 bg-rose-50 border border-rose-200 rounded px-3 py-2">
              {driveError}
            </div>
          )}
          {driveFiles.length > 0 && (
            <div className="divide-y divide-[#DCECE4] bg-white rounded-lg border border-[#DCECE4]">
              {driveFiles.map((df) => {
                const alreadyLinked = linkedDriveIds.has(df.id);
                return (
                  <div
                    key={df.id}
                    className="p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <a
                        href={df.webViewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#0C2340] hover:underline truncate block"
                      >
                        {df.name}
                      </a>
                      <div className="text-[11px] text-[#536B85]">
                        {(df.size / 1024).toFixed(0)} KB • Kemas kini {fmtDate(df.updatedAt.slice(0, 10))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                      {alreadyLinked ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#347A63] bg-[#EBF5F0] border border-[#C8E6D7] px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          Sudah di Hub
                        </span>
                      ) : (
                        <>
                          <select
                            value={linkTargetByDriveId[df.id] || ""}
                            onChange={(e) =>
                              setLinkTargetByDriveId((prev) => ({ ...prev, [df.id]: e.target.value }))
                            }
                            className="px-2 py-1 rounded border border-[#DCD7CC] text-[11px] max-w-[260px]"
                          >
                            <option value="">Pilih rekod kos...</option>
                            {expenses
                              .filter((e) => !e.receipt_file_id)
                              .map((e) => (
                                <option key={e.id} value={e.id}>
                                  {e.expense_number} • {fmtDate(e.expense_date)} • {e.recipient_name} ({fmtRM(e.amount)})
                                </option>
                              ))}
                          </select>
                          <button
                            type="button"
                            disabled={!linkTargetByDriveId[df.id]}
                            onClick={() => handleLinkDriveFileToExpense(df)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#347A63] hover:bg-[#2A6350] text-white text-[11px] font-semibold cursor-pointer disabled:opacity-40"
                          >
                            <Link2 className="w-3 h-3" />
                            Pautkan
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCreateExpenseFromDrive(df)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#0C2340] text-[#0C2340] hover:bg-[#FAF8F4] text-[11px] font-semibold cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            Cipta Rekod Kos
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Expense Table with Receipt Upload/Preview */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DCD7CC] bg-[#FAF8F4]/60 text-[11px] uppercase tracking-wider text-[#536B85]">
              <th className="py-3 px-4 font-semibold">Tarikh</th>
              <th className="py-3 px-4 font-semibold">Kategori</th>
              <th className="py-3 px-4 font-semibold">Penerima / Pembekal</th>
              <th className="py-3 px-4 font-semibold">Perincian</th>
              <th className="py-3 px-4 font-semibold text-right">Jumlah</th>
              <th className="py-3 px-4 font-semibold text-right">Resit (Peti Simpanan)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE4] text-xs">
            {filteredExpenses.map((exp) => (
              <tr key={exp.id} className="hover:bg-[#FAF8F4] transition-colors">
                <td className="py-3 px-4 text-[#536B85] whitespace-nowrap">
                  <div>{fmtDate(exp.expense_date)}</div>
                  <div className="text-[10px] font-mono text-[#7D8FA3]">{exp.expense_number}</div>
                </td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <span className="inline-block px-2 py-0.5 rounded bg-[#FAF8F4] border border-[#DCD7CC] text-[#0C2340] text-[10px] font-semibold">
                    {exp.category}
                  </span>
                </td>
                <td className="py-3 px-4 font-medium text-[#0C2340]">
                  {exp.recipient_name}
                </td>
                <td className="py-3 px-4 text-[#536B85] max-w-xs truncate" title={exp.description || ""}>
                  {exp.description || exp.payment_method}
                </td>
                <td className="py-3 px-4 text-right font-semibold text-[#B45309] whitespace-nowrap">
                  {fmtRM(exp.amount)}
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  {exp.receipt_file_id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#347A63] bg-[#EBF5F0] border border-[#C8E6D7] px-2 py-0.5 rounded-full">
                        {isGoogleDriveReceiptId(exp.receipt_file_id) ? (
                          <>
                            <HardDrive className="w-3 h-3" />
                            Drive
                          </>
                        ) : isSupabaseReceiptId(exp.receipt_file_id) ? (
                          <>
                            <Cloud className="w-3 h-3" />
                            {exp.drive_file_id ? "Cloud + Drive" : "Cloud"}
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            Ada Resit
                          </>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleViewReceipt(exp)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#DCD7CC] bg-white hover:bg-[#FAF8F4] text-[#0C2340] text-[11px] font-medium cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        Lihat
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReceipt(exp)}
                        className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                        title="Buang resit"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-dashed border-[#A9B5C4] bg-white hover:bg-[#FAF8F4] text-[#536B85] hover:text-[#0C2340] text-[11px] font-medium cursor-pointer">
                      <FileUp className="w-3 h-3" />
                      {uploadingId === exp.id ? "Memuat naik..." : "Muat Naik Resit"}
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleFileUpload(exp, f);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ADD EXPENSE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateExpense}
            className="bg-white rounded-xl max-w-lg w-full shadow-2xl border border-[#DCD7CC] overflow-hidden my-8"
          >
            <div className="px-5 py-3.5 bg-[#FAF8F4] border-b border-[#DCD7CC] flex items-center justify-between">
              <div className="font-bold text-sm text-[#0C2340]">Tambah Perbelanjaan &amp; Resit</div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-[#536B85] hover:bg-[#EFECE4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#0C2340] mb-1">Tarikh</label>
                  <input
                    type="date"
                    required
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DCD7CC]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0C2340] mb-1">Jumlah (RM)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DCD7CC]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#0C2340] mb-1">Kategori</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-[#DCD7CC]"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#0C2340] mb-1">Penerima / Pembekal</label>
                <input
                  type="text"
                  required
                  placeholder="cth: Cytron Technologies / DeepSeek / Digi"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-[#DCD7CC]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#0C2340] mb-1">Kaedah Bayaran</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DCD7CC]"
                  >
                    <option value="Maybank M2U">Maybank M2U</option>
                    <option value="DuitNow QR">DuitNow QR</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Claim Khai (CIMB)">Claim Khai (CIMB)</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={taxDeductible}
                      onChange={(e) => setTaxDeductible(e.target.checked)}
                    />
                    <span className="font-semibold text-[#0C2340]">Boleh Tolak Cukai LHDN</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#0C2340] mb-1">Perincian / Nota</label>
                <input
                  type="text"
                  placeholder="Penerangan ringkas pembelian"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-[#DCD7CC]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#0C2340] mb-1">Lampirkan Resit (PDF / Gambar)</label>
                {pendingDriveFile ? (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#EBF5F0] border border-[#C8E6D7] text-[#347A63]">
                    <span className="truncate font-semibold">Drive: {pendingDriveFile.name}</span>
                    <button
                      type="button"
                      onClick={() => setPendingDriveFile(null)}
                      className="text-xs underline shrink-0 cursor-pointer"
                    >
                      Tukar
                    </button>
                  </div>
                ) : (
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setPendingFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-[#536B85]"
                  />
                )}
              </div>
            </div>
            <div className="px-5 py-3.5 bg-[#FAF8F4] border-t border-[#DCD7CC] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-lg border border-[#DCD7CC] bg-white text-xs font-semibold text-[#536B85] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0C2340] hover:bg-[#17365D] text-white text-xs font-semibold cursor-pointer"
              >
                Simpan Perbelanjaan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RECEIPT PREVIEW MODAL */}
      {previewFile && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-3xl w-full shadow-2xl border border-[#DCD7CC] overflow-hidden my-8">
            <div className="px-5 py-3 bg-[#FAF8F4] border-b border-[#DCD7CC] flex items-center justify-between">
              <div className="text-xs">
                <div className="font-bold text-[#0C2340]">
                  Resit: {previewFile.exp.recipient_name} ({fmtRM(previewFile.exp.amount)})
                </div>
                <div className="text-[#536B85]">{previewFile.file.name}</div>
              </div>
              <div className="flex items-center gap-2">
                {previewFile.file.webViewLink && (
                  <a
                    href={previewFile.file.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DCD7CC] bg-white text-[#0C2340] text-xs font-semibold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Buka di Drive
                  </a>
                )}
                {previewFile.file.storage !== "gdrive" && (
                  <a
                    href={previewFile.file.dataUrl}
                    download={previewFile.file.name}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0C2340] text-white text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Muat Turun
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className="p-1.5 rounded-lg text-[#536B85] hover:bg-[#EFECE4] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4 bg-slate-100 max-h-[75vh] overflow-auto flex justify-center">
              {previewFile.file.storage === "gdrive" || previewFile.file.type.includes("pdf") ? (
                <iframe
                  src={previewFile.file.dataUrl}
                  title={previewFile.file.name}
                  className="w-full h-[68vh] rounded border border-slate-300 bg-white"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={previewFile.file.dataUrl}
                  alt={previewFile.file.name}
                  className="max-h-[68vh] w-auto rounded shadow"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
