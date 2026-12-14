// Client-side vector A4 PDF generator for MK Venture Maker Solution
// Generates both Official Invoice PDFs (INV...) and Official Receipt PDFs (RCP...)

import { jsPDF } from "jspdf";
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

function sanitizeFileSegment(text: string): string {
  return text.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
}

export function buildPdfFileName(
  docNo: string,
  customer?: Customer
): string {
  const custName = sanitizeFileSegment(customer?.customer_name || "Customer");
  return `${docNo} - ${custName}.pdf`;
}

function buildInvoiceOrReceiptDoc(
  mode: "invoice" | "receipt",
  invoice: Invoice,
  items: InvoiceItem[],
  customer?: Customer,
  profileInput?: LhdnProfile
): jsPDF {
  const profile = profileInput || DEFAULT_LHDN_PROFILE;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const isReceipt = mode === "receipt";
  const accent: [number, number, number] = isReceipt ? [52, 122, 99] : [12, 35, 64]; // #347A63 vs #0C2340
  const lightBg: [number, number, number] = isReceipt ? [235, 245, 240] : [250, 248, 244];
  const muted: [number, number, number] = [83, 107, 133];
  const border: [number, number, number] = [220, 215, 204];

  const pageW = 210;
  const margin = 16;
  const contentW = pageW - margin * 2;

  // Top accent bar
  doc.setFillColor(...accent);
  doc.rect(0, 0, pageW, 6, "F");

  // Company Header (Left)
  let y = 18;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(12, 35, 64);
  doc.text(profile.business_name || "MK Venture Maker Solution", margin, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...muted);
  y += 5;
  const regLine = profile.tin
    ? `SSM Reg: ${profile.brn}  |  LHDN TIN: ${profile.tin}`
    : `SSM Reg: ${profile.brn}`;
  doc.text(regLine, margin, y);
  y += 4.2;
  doc.text(`${profile.address}, ${profile.postcode} ${profile.city}`, margin, y);
  y += 4.2;
  doc.text(`Tel: ${profile.phone}  |  Email: ${profile.email}`, margin, y);

  // Document Title & Number (Right)
  const docNo = isReceipt ? getReceiptNumber(invoice.invoice_number) : invoice.invoice_number;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...accent);
  doc.text(isReceipt ? "OFFICIAL RECEIPT" : "INVOICE", pageW - margin, 19, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(12, 35, 64);
  doc.text(docNo, pageW - margin, 25.5, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...muted);
  doc.text(`Date: ${fmtDate(invoice.invoice_date)}`, pageW - margin, 30.5, { align: "right" });
  if (isReceipt) {
    doc.text(`Ref Invoice: ${invoice.invoice_number}`, pageW - margin, 34.8, { align: "right" });
  } else if (invoice.reference_no) {
    doc.text(`Ref: ${invoice.reference_no}`, pageW - margin, 34.8, { align: "right" });
  }

  // Divider
  y = 41;
  doc.setDrawColor(...border);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageW - margin, y);

  // Bill To / Received From Box
  y += 6;
  doc.setFillColor(...lightBg);
  doc.setDrawColor(...border);
  doc.roundedRect(margin, y, contentW, 24, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...accent);
  doc.text(isReceipt ? "RECEIVED WITH THANKS FROM" : "BILL TO", margin + 4, y + 5.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(12, 35, 64);
  doc.text(customer?.customer_name || "Valued Customer", margin + 4, y + 11.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...muted);
  const custAddr = customer?.address ? doc.splitTextToSize(customer.address, 105) : [];
  if (custAddr.length > 0) {
    doc.text(custAddr.slice(0, 2), margin + 4, y + 16.5);
  } else if (customer?.company_name) {
    doc.text(customer.company_name, margin + 4, y + 16.5);
  }

  // Right side of Bill To box: Status & Payment Terms
  const rightMetaX = pageW - margin - 4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...muted);
  doc.text("PAYMENT TERMS", rightMetaX, y + 5.5, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(12, 35, 64);
  doc.text(invoice.payment_terms || "Full Payment", rightMetaX, y + 10.5, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  if (invoice.status === "paid") {
    doc.setTextColor(52, 122, 99);
    doc.text("STATUS: PAID", rightMetaX, y + 19, { align: "right" });
  } else {
    doc.setTextColor(180, 83, 9);
    doc.text(`STATUS: ${invoice.status.toUpperCase()}`, rightMetaX, y + 19, { align: "right" });
  }

  y += 30;

  // Receipt acknowledgement line
  if (isReceipt) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(12, 35, 64);
    const ack = `Received with thanks the sum of ${fmtRM(invoice.paid_amount || invoice.total_amount)} in full settlement of Invoice ${invoice.invoice_number}${invoice.reference_no ? ` (Ref: ${invoice.reference_no})` : ""}.`;
    const ackLines = doc.splitTextToSize(ack, contentW);
    doc.text(ackLines, margin, y);
    y += ackLines.length * 5 + 4;
  }

  // Items Table Header
  doc.setFillColor(...accent);
  doc.rect(margin, y, contentW, 8, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text("#", margin + 3, y + 5.4);
  doc.text("DESCRIPTION", margin + 12, y + 5.4);
  doc.text("QTY", margin + 118, y + 5.4, { align: "right" });
  doc.text("UNIT PRICE", margin + 146, y + 5.4, { align: "right" });
  doc.text("AMOUNT", pageW - margin - 3, y + 5.4, { align: "right" });

  y += 8;

  // Items Rows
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

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  safeItems.forEach((it, idx) => {
    const descLines = doc.splitTextToSize(it.description || "-", 98);
    const rowH = Math.max(9, descLines.length * 4.8 + 4);

    if (y + rowH > 245) {
      doc.addPage();
      y = 20;
    }

    if (idx % 2 === 1) {
      doc.setFillColor(250, 248, 244);
      doc.rect(margin, y, contentW, rowH, "F");
    }

    doc.setDrawColor(...border);
    doc.line(margin, y + rowH, pageW - margin, y + rowH);

    doc.setTextColor(...muted);
    doc.text(String(idx + 1), margin + 3, y + 5.6);

    doc.setTextColor(12, 35, 64);
    doc.text(descLines, margin + 12, y + 5.6);

    doc.text(String(it.quantity), margin + 118, y + 5.6, { align: "right" });
    doc.text(fmtRM(it.unit_price), margin + 146, y + 5.6, { align: "right" });

    doc.setFont("helvetica", "bold");
    doc.text(fmtRM(it.line_total), pageW - margin - 3, y + 5.6, { align: "right" });
    doc.setFont("helvetica", "normal");

    y += rowH;
  });

  // Totals Block (Right aligned)
  y += 6;
  const totLabelX = pageW - margin - 44;
  const totValX = pageW - margin - 3;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...muted);
  doc.text("Subtotal:", totLabelX, y, { align: "right" });
  doc.setTextColor(12, 35, 64);
  doc.text(fmtRM(invoice.subtotal || invoice.total_amount), totValX, y, { align: "right" });

  if (invoice.discount_amount && invoice.discount_amount > 0) {
    y += 5.5;
    doc.setTextColor(...muted);
    doc.text("Discount:", totLabelX, y, { align: "right" });
    doc.setTextColor(180, 83, 9);
    doc.text(`-${fmtRM(invoice.discount_amount)}`, totValX, y, { align: "right" });
  }

  y += 7;
  doc.setFillColor(...accent);
  doc.roundedRect(pageW - margin - 76, y - 5.2, 76, 9.5, 1.5, 1.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(255, 255, 255);
  doc.text(isReceipt ? "TOTAL PAID" : "TOTAL", totLabelX, y + 1, { align: "right" });
  doc.text(
    fmtRM(isReceipt ? invoice.paid_amount || invoice.total_amount : invoice.total_amount),
    totValX,
    y + 1,
    { align: "right" }
  );

  // Payment Bank Details (Left/Bottom)
  y += 16;
  if (y < 252) {
    doc.setFillColor(250, 248, 244);
    doc.setDrawColor(...border);
    doc.roundedRect(margin, y, contentW, 20, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(12, 35, 64);
    doc.text("PAYMENT DETAILS (BANK TRANSFER)", margin + 4, y + 6);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...muted);
    doc.text("Bank: Maybank Islamic Berhad", margin + 4, y + 11.2);
    doc.text("Account Name: MK VENTURE MAKER SOLUTION   |   Account No: 5573 8007 1880", margin + 4, y + 16);
  }

  // Notes if any
  if (invoice.notes && y + 26 < 275) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(...muted);
    doc.text(`Notes: ${invoice.notes}`, margin, y + 26);
  }

  // Footer
  doc.setDrawColor(...border);
  doc.line(margin, 282, pageW - margin, 282);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...muted);
  doc.text(
    "This is a computer-generated document by MK Venture Maker Solution (CA0356505-U). No signature is required.",
    pageW / 2,
    287,
    { align: "center" }
  );

  return doc;
}

export function generateInvoicePdfFile(
  mode: "invoice" | "receipt",
  invoice: Invoice,
  items: InvoiceItem[],
  customer?: Customer,
  profile?: LhdnProfile
): { file: File; fileName: string; doc: jsPDF } {
  const docNo = mode === "receipt" ? getReceiptNumber(invoice.invoice_number) : invoice.invoice_number;
  const fileName = buildPdfFileName(docNo, customer);
  const doc = buildInvoiceOrReceiptDoc(mode, invoice, items, customer, profile);
  const blob = doc.output("blob");
  const file = new File([blob], fileName, { type: "application/pdf" });
  return { file, fileName, doc };
}

export function downloadGeneratedInvoicePdf(
  mode: "invoice" | "receipt",
  invoice: Invoice,
  items: InvoiceItem[],
  customer?: Customer,
  profile?: LhdnProfile
): { file: File; fileName: string } {
  const { file, fileName, doc } = generateInvoicePdfFile(mode, invoice, items, customer, profile);
  doc.save(fileName);
  return { file, fileName };
}
