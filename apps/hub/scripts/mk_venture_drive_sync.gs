/**
 * MK Venture Maker Solution — Two-Way Google Drive Sync (Hub <-> Google Drive)
 *
 * Cara Deploy (Sekali Sahaja — 2 minit):
 * 1. Buka https://script.google.com (akaun khairultajudin13@gmail.com) -> New Project.
 * 2. Namakan projek: "MK Venture Drive Sync" dan tampal keseluruhan kod ini.
 * 3. Tukar nilai SYNC_TOKEN di bawah kepada kata laluan rahsia pilihan anda.
 * 4. Klik Deploy -> New deployment -> Type: Web app
 *      - Execute as: Me (khairultajudin13@gmail.com)
 *      - Who has access: Anyone
 * 5. Salin "Web app URL" (berakhir dengan /exec) dan tampal ke dalam
 *    hub.khaispace.com/#invoices -> Peti Resit Perbelanjaan -> Tetapan Auto-Sync Drive.
 */

const FOLDER_ID_EXPENSES = "1kLGAfkdtdxLfRUwMgc9BjRi_wHSPWjaR"; // MK Venture / 2026 / 04_Resit_Perbelanjaan
const SYNC_TOKEN = "TUKAR-KEPADA-TOKEN-RAHSIA-ANDA"; // Tukar sebelum Deploy!

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function isAuthorized(token) {
  return Boolean(token) && token === SYNC_TOKEN;
}

/**
 * Senaraikan fail dalam folder 04_Resit_Perbelanjaan.
 * Token tidak pernah diterima melalui URL/query string.
 */
function listExpenseFiles(folderId) {
  const folder = DriveApp.getFolderById(folderId || FOLDER_ID_EXPENSES);
  const iter = folder.getFiles();
  const files = [];

  while (iter.hasNext()) {
    const f = iter.next();
    if (f.isTrashed()) continue;
    const id = f.getId();
    files.push({
      id: id,
      name: f.getName(),
      mimeType: f.getMimeType(),
      size: f.getSize(),
      createdAt: f.getDateCreated().toISOString(),
      updatedAt: f.getLastUpdated().toISOString(),
      webViewLink: "https://drive.google.com/file/d/" + id + "/view",
      previewUrl: "https://drive.google.com/file/d/" + id + "/preview",
      downloadUrl: "https://drive.google.com/uc?export=download&id=" + id,
    });
  }

  files.sort(function (a, b) {
    return b.updatedAt.localeCompare(a.updatedAt);
  });

  return { ok: true, folderId: folderId || FOLDER_ID_EXPENSES, files: files };
}

/**
 * GET tidak lagi menerima token. Gunakan POST dengan token dalam header
 * X-Sync-Token dan badan JSON (Apps Script tidak mendedahkan header, jadi
 * token juga dihantar dalam badan untuk pengesahan di sisi skrip).
 */
function doGet(e) {
  return jsonResponse({
    ok: false,
    error: "Token in URL is disabled. Use POST with action=list and X-Sync-Token header.",
  });
}

/**
 * POST (Content-Type: text/plain;charset=utf-8)
 * Body JSON: { token, action: "upload", fileName, mimeType, base64, folderId? }
 * Simpan fail resit yang dimuat naik dari Hub terus ke Google Drive.
 */
function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || "{}";
    const body = JSON.parse(raw);

    if (!isAuthorized(body.token)) {
      return jsonResponse({ ok: false, error: "Unauthorized token" });
    }

    if (body.action === "list") {
      return jsonResponse(listExpenseFiles(body.folderId));
    }

    if (body.action === "upload") {
      if (!body.base64 || !body.fileName) {
        return jsonResponse({ ok: false, error: "Missing fileName or base64" });
      }
      const folderId = body.folderId || FOLDER_ID_EXPENSES;
      const folder = DriveApp.getFolderById(folderId);
      const bytes = Utilities.base64Decode(body.base64);
      const blob = Utilities.newBlob(
        bytes,
        body.mimeType || "application/octet-stream",
        body.fileName
      );
      const created = folder.createFile(blob);
      const id = created.getId();

      return jsonResponse({
        ok: true,
        fileId: id,
        name: created.getName(),
        webViewLink: "https://drive.google.com/file/d/" + id + "/view",
        previewUrl: "https://drive.google.com/file/d/" + id + "/preview",
      });
    }

    return jsonResponse({ ok: false, error: "Unknown action" });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
