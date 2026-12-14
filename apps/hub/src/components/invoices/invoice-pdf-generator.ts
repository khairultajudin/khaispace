// Zero-dependency vector A4 PDF 1.4 generator for MK Venture Maker Solution
// Generates genuine .pdf files for Official Invoices (INV...) and Official Receipts (RCP...)
// Works 100% client-side in static Next.js / Cloudflare Pages with zero external npm dependencies.

import {
  Customer,
  DEFAULT_LHDN_PROFILE,
  Invoice,
  InvoiceItem,
  LhdnProfile,
  fmtDate,
  fmtRM,
  getReceiptNumber,
} from "./types";

export const GDRIVE_FOLDER_IDS = {
  invoices2026: "14vPd_swUANI95VEKlCD-UY3Z3h7i4RQ7",
  receipts2026: "1s6B3iTUuQtqGl7ZBgkKOZB9Gp1VNgCMa",
  expenses2026: "1kLGAfkdtdxLfRUwMgc9BjRi_wHSPWjaR",
} as const;

const PAGE_W = 595.28; // A4 width in pt
const PAGE_H = 841.89; // A4 height in pt
const MM_TO_PT = 72 / 25.4;

function mm(v: number): number {
  return v * MM_TO_PT;
}

function sanitizeFileSegment(text: string): string {
  return text.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
}

export function buildPdfFileName(docNo: string, customer?: Customer): string {
  const custName = sanitizeFileSegment(customer?.customer_name || "Customer");
  return `${docNo} - ${custName}.pdf`;
}

// Escape ASCII text for PDF literal string (...)
function pdfStr(text: string): string {
  const ascii = text
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E]/g, " ");
  return `(${ascii.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")})`;
}

// Approximate Helvetica character width ratio for right/center alignment and wrapping
function estimateWidthPt(text: string, fontSize: number, bold = false): number {
  const factor = bold ? 0.56 : 0.52;
  return text.length * fontSize * factor;
}

function wrapText(text: string, maxWidthMm: number, fontSize: number, bold = false): string[] {
  const maxPt = mm(maxWidthMm);
  const paragraphs = String(text || "-").split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (estimateWidthPt(candidate, fontSize, bold) <= maxPt) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines.length > 0 ? lines : ["-"];
}

class MiniPdfWriter {
  private ops: string[] = [];

  private rgb(r: number, g: number, b: number): string {
    return `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)}`;
  }

  private yPt(yMm: number): number {
    return PAGE_H - mm(yMm);
  }

  fillRect(xMm: number, yMm: number, wMm: number, hMm: number, color: [number, number, number]) {
    const x = mm(xMm);
    const y = PAGE_H - mm(yMm + hMm);
    const w = mm(wMm);
    const h = mm(hMm);
    this.ops.push(`${this.rgb(...color)} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  }

  strokeFillRect(
    xMm: number,
    yMm: number,
    wMm: number,
    hMm: number,
    fill: [number, number, number],
    stroke: [number, number, number],
    lineWidth = 0.6
  ) {
    const x = mm(xMm);
    const y = PAGE_H - mm(yMm + hMm);
    const w = mm(wMm);
    const h = mm(hMm);
    this.ops.push(
      `${lineWidth.toFixed(2)} w ${this.rgb(...fill)} rg ${this.rgb(...stroke)} RG ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re B`
    );
  }

  line(x1Mm: number, y1Mm: number, x2Mm: number, y2Mm: number, color: [number, number, number], width = 0.6) {
    this.ops.push(
      `${width.toFixed(2)} w ${this.rgb(...color)} RG ${mm(x1Mm).toFixed(2)} ${this.yPt(y1Mm).toFixed(2)} m ${mm(x2Mm).toFixed(2)} ${this.yPt(y2Mm).toFixed(2)} l S`
    );
  }

  text(
    str: string,
    xMm: number,
    yMm: number,
    opts: {
      size?: number;
      bold?: boolean;
      italic?: boolean;
      color?: [number, number, number];
      align?: "left" | "right" | "center";
    } = {}
  ) {
    const size = opts.size ?? 9;
    const fontKey = opts.bold ? "/F2" : opts.italic ? "/F3" : "/F1";
    const color = opts.color ?? [12, 35, 64];
    const align = opts.align ?? "left";
    let xPt = mm(xMm);
    if (align === "right") {
      xPt -= estimateWidthPt(str, size, opts.bold);
    } else if (align === "center") {
      xPt -= estimateWidthPt(str, size, opts.bold) / 2;
    }
    const yPt = this.yPt(yMm);
    this.ops.push(
      `BT ${fontKey} ${size.toFixed(1)} Tf ${this.rgb(...color)} rg 1 0 0 1 ${xPt.toFixed(2)} ${yPt.toFixed(2)} Tm ${pdfStr(str)} Tj ET`
    );
  }

  toPdfBytes(): Uint8Array {
    const stream = this.ops.join("\n");
    const objects: string[] = [
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>\nendobj\n`,
      "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
      "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
      "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique >>\nendobj\n",
      `7 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    ];

    let pdf = "%PDF-1.4\n";
    const offsets: number[] = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj;
    }

    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) {
      bytes[i] = pdf.charCodeAt(i) & 0xff;
    }
    return bytes;
  }
}

function buildInvoiceOrReceiptPdfBytes(
  mode: "invoice" | "receipt",
  invoice: Invoice,
  items: InvoiceItem[],
  customer?: Customer,
  profileInput?: LhdnProfile
): Uint8Array {
  const profile = profileInput || DEFAULT_LHDN_PROFILE;
  const pdf = new MiniPdfWriter();

  const isReceipt = mode === "receipt";
  const accent: [number, number, number] = isReceipt ? [52, 122, 99] : [12, 35, 64];
  const lightBg: [number, number, number] = isReceipt ? [235, 245, 240] : [250, 248, 244];
  const navy: [number, number, number] = [12, 35, 64];
  const muted: [number, number, number] = [83, 107, 133];
  const border: [number, number, number] = [220, 215, 204];
  const white: [number, number, number] = [255, 255, 255];

  const pageW = 210;
  const margin = 16;
  const contentW = pageW - margin * 2;

  // Top accent bar
  pdf.fillRect(0, 0, pageW, 6, accent);

  // Company Header (Left)
  let y = 18;
  pdf.text(profile.business_name || "MK Venture Maker Solution", margin, y, {
    size: 15,
    bold: true,
    color: navy,
  });
  y += 5.2;
  const regLine = profile.tin
    ? `SSM Reg: ${profile.brn}  |  LHDN TIN: ${profile.tin}`
    : `SSM Reg: ${profile.brn}`;
  pdf.text(regLine, margin, y, { size: 8.5, color: muted });
  y += 4.3;
  pdf.text(`${profile.address}, ${profile.postcode} ${profile.city}`, margin, y, {
    size: 8.5,
    color: muted,
  });
  y += 4.3;
  pdf.text(`Tel: ${profile.phone}  |  Email: ${profile.email}`, margin, y, {
    size: 8.5,
    color: muted,
  });

  // Document Title & Number (Right)
  const docNo = isReceipt ? getReceiptNumber(invoice.invoice_number) : invoice.invoice_number;
  pdf.text(isReceipt ? "OFFICIAL RECEIPT" : "INVOICE", pageW - margin, 19, {
    size: 19,
    bold: true,
    color: accent,
    align: "right",
  });
  pdf.text(docNo, pageW - margin, 25.5, { size: 10.5, bold: true, color: navy, align: "right" });
  pdf.text(`Date: ${fmtDate(invoice.invoice_date)}`, pageW - margin, 30.5, {
    size: 8.5,
    color: muted,
    align: "right",
  });
  if (isReceipt) {
    pdf.text(`Ref Invoice: ${invoice.invoice_number}`, pageW - margin, 34.8, {
      size: 8.5,
      color: muted,
      align: "right",
    });
  } else if (invoice.reference_no) {
    pdf.text(`Ref: ${invoice.reference_no}`, pageW - margin, 34.8, {
      size: 8.5,
      color: muted,
      align: "right",
    });
  }

  // Divider
  y = 41;
  pdf.line(margin, y, pageW - margin, y, border, 0.7);

  // Bill To / Received From Box
  y += 6;
  pdf.strokeFillRect(margin, y, contentW, 24, lightBg, border, 0.6);

  pdf.text(isReceipt ? "RECEIVED WITH THANKS FROM" : "BILL TO", margin + 4, y + 5.8, {
    size: 8,
    bold: true,
    color: accent,
  });
  pdf.text(customer?.customer_name || "Valued Customer", margin + 4, y + 11.8, {
    size: 10.5,
    bold: true,
    color: navy,
  });
  const addrLines = customer?.address
    ? wrapText(customer.address, 100, 8.5).slice(0, 2)
    : customer?.company_name
    ? [customer.company_name]
    : [];
  addrLines.forEach((ln, i) => {
    pdf.text(ln, margin + 4, y + 16.5 + i * 4.2, { size: 8.5, color: muted });
  });

  // Right side of Bill To box
  const rightMetaX = pageW - margin - 4;
  pdf.text("PAYMENT TERMS", rightMetaX, y + 5.8, {
    size: 8,
    bold: true,
    color: muted,
    align: "right",
  });
  pdf.text(invoice.payment_terms || "Full Payment", rightMetaX, y + 10.8, {
    size: 9,
    color: navy,
    align: "right",
  });
  pdf.text(
    invoice.status === "paid" ? "STATUS: PAID" : `STATUS: ${invoice.status.toUpperCase()}`,
    rightMetaX,
    y + 19.2,
    {
      size: 9.5,
      bold: true,
      color: invoice.status === "paid" ? [52, 122, 99] : [180, 83, 9],
      align: "right",
    }
  );

  y += 30;

  // Receipt acknowledgement line
  if (isReceipt) {
    const ack = `Received with thanks the sum of ${fmtRM(invoice.paid_amount || invoice.total_amount)} in full settlement of Invoice ${invoice.invoice_number}${invoice.reference_no ? ` (Ref: ${invoice.reference_no})` : ""}.`;
    const ackLines = wrapText(ack, contentW, 9.5);
    ackLines.forEach((ln, i) => {
      pdf.text(ln, margin, y + i * 4.8, { size: 9.5, color: navy });
    });
    y += ackLines.length * 4.8 + 4;
  }

  // Table Header
  pdf.fillRect(margin, y, contentW, 8, accent);
  pdf.text("#", margin + 3, y + 5.4, { size: 8.5, bold: true, color: white });
  pdf.text("DESCRIPTION", margin + 12, y + 5.4, { size: 8.5, bold: true, color: white });
  pdf.text("QTY", margin + 118, y + 5.4, { size: 8.5, bold: true, color: white, align: "right" });
  pdf.text("UNIT PRICE", margin + 146, y + 5.4, { size: 8.5, bold: true, color: white, align: "right" });
  pdf.text("AMOUNT", pageW - margin - 3, y + 5.4, { size: 8.5, bold: true, color: white, align: "right" });
  y += 8;

  const safeItems =
    items.length > 0
      ? items
      : [
          {
            id: "fallback",
            invoice_id: invoice.id,
            item_order: 1,
            description: "Services / Products",
            quantity: 1,
            unit_price: invoice.total_amount,
            line_total: invoice.total_amount,
          },
        ];

  safeItems.forEach((it, idx) => {
    const descLines = wrapText(it.description || "-", 96, 9);
    const rowH = Math.max(9, descLines.length * 4.6 + 4.4);
    if (y + rowH > 235) return;

    if (idx % 2 === 1) {
      pdf.fillRect(margin, y, contentW, rowH, [250, 248, 244]);
    }
    pdf.line(margin, y + rowH, pageW - margin, y + rowH, border, 0.5);

    pdf.text(String(idx + 1), margin + 3, y + 5.6, { size: 9, color: muted });
    descLines.forEach((ln, li) => {
      pdf.text(ln, margin + 12, y + 5.6 + li * 4.6, { size: 9, color: navy });
    });
    pdf.text(String(it.quantity), margin + 118, y + 5.6, { size: 9, color: navy, align: "right" });
    pdf.text(fmtRM(it.unit_price), margin + 146, y + 5.6, { size: 9, color: navy, align: "right" });
    pdf.text(fmtRM(it.line_total), pageW - margin - 3, y + 5.6, {
      size: 9,
      bold: true,
      color: navy,
      align: "right",
    });

    y += rowH;
  });

  // Totals Block
  y += 7;
  const totLabelX = pageW - margin - 44;
  const totValX = pageW - margin - 3;

  pdf.text("Subtotal:", totLabelX, y, { size: 9, color: muted, align: "right" });
  pdf.text(fmtRM(invoice.subtotal || invoice.total_amount), totValX, y, {
    size: 9,
    color: navy,
    align: "right",
  });

  if (invoice.discount_amount && invoice.discount_amount > 0) {
    y += 5.5;
    pdf.text("Discount:", totLabelX, y, { size: 9, color: muted, align: "right" });
    pdf.text(`-${fmtRM(invoice.discount_amount)}`, totValX, y, {
      size: 9,
      color: [180, 83, 9],
      align: "right",
    });
  }

  y += 7;
  pdf.fillRect(pageW - margin - 76, y - 5.4, 76, 9.5, accent);
  pdf.text(isReceipt ? "TOTAL PAID" : "TOTAL", totLabelX, y + 1, {
    size: 10.5,
    bold: true,
    color: white,
    align: "right",
  });
  pdf.text(
    fmtRM(isReceipt ? invoice.paid_amount || invoice.total_amount : invoice.total_amount),
    totValX,
    y + 1,
    { size: 10.5, bold: true, color: white, align: "right" }
  );

  // Payment Bank Details
  y += 16;
  if (y < 252) {
    pdf.strokeFillRect(margin, y, contentW, 20, [250, 248, 244], border, 0.6);
    pdf.text("PAYMENT DETAILS (BANK TRANSFER)", margin + 4, y + 6, {
      size: 8.5,
      bold: true,
      color: navy,
    });
    pdf.text("Bank: Maybank Islamic Berhad", margin + 4, y + 11.2, { size: 8.5, color: muted });
    pdf.text(
      "Account Name: MK VENTURE MAKER SOLUTION   |   Account No: 5573 8007 1880",
      margin + 4,
      y + 16,
      { size: 8.5, color: muted }
    );
  }

  if (invoice.notes && y + 26 < 275) {
    pdf.text(`Notes: ${invoice.notes}`, margin, y + 26, { size: 8, italic: true, color: muted });
  }

  // Footer
  pdf.line(margin, 282, pageW - margin, 282, border, 0.5);
  pdf.text(
    "This is a computer-generated document by MK Venture Maker Solution (CA0356505-U). No signature is required.",
    pageW / 2,
    287,
    { size: 7.5, color: muted, align: "center" }
  );

  return pdf.toPdfBytes();
}

export function generateInvoicePdfFile(
  mode: "invoice" | "receipt",
  invoice: Invoice,
  items: InvoiceItem[],
  customer?: Customer,
  profile?: LhdnProfile
): { file: File; fileName: string; blob: Blob } {
  const docNo = mode === "receipt" ? getReceiptNumber(invoice.invoice_number) : invoice.invoice_number;
  const fileName = buildPdfFileName(docNo, customer);
  const bytes = buildInvoiceOrReceiptPdfBytes(mode, invoice, items, customer, profile);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const file = new File([blob], fileName, { type: "application/pdf" });
  return { file, fileName, blob };
}

export function downloadGeneratedInvoicePdf(
  mode: "invoice" | "receipt",
  invoice: Invoice,
  items: InvoiceItem[],
  customer?: Customer,
  profile?: LhdnProfile
): { file: File; fileName: string } {
  const { file, fileName, blob } = generateInvoicePdfFile(mode, invoice, items, customer, profile);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return { file, fileName };
}
