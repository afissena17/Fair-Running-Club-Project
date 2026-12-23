import crypto from 'crypto';

export interface InvoicePdfData {
  invoiceNumber: string;
  orderId: string;
  status: string;
  paidAt: string;
  memberName: string;
  memberEmail: string;
  categoryLabel: string;
  packageName: string;
  billingLabel: string;
  trainingMode: string;
  isRenewal: boolean;
  grossAmountFormatted: string;
  paymentMethod: string;
  transactionId: string;
  validUntil: string | null;
}

function getReceiptSecret(): string {
  return process.env.SESSION_SECRET || 'frc-receipt-fallback-secret-key';
}

export function createReceiptAccessToken(orderId: string, secretOverride?: string): string {
  return crypto
    .createHmac('sha256', secretOverride ?? getReceiptSecret())
    .update(`invoice:${orderId}`)
    .digest('base64url');
}

export function verifyReceiptAccessToken(
  orderId: string,
  token: string,
  secretOverride?: string
): boolean {
  const expected = createReceiptAccessToken(orderId, secretOverride);
  const a = Buffer.from(token.trim(), 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function sanitizePdfText(input: string): string {
  // PDF standard Helvetica uses WinAnsi / printable ASCII safely
  const ascii = input
    .normalize('NFKD')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return ascii.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

interface DrawCmd {
  toString(): string;
}

/**
 * Pure TypeScript PDF 1.4 generator for printable A4 official payment invoices.
 * Zero external dependencies.
 */
export function buildInvoicePdfBuffer(data: InvoicePdfData): Buffer {
  const W = 595; // A4 pt
  const H = 842; // A4 pt
  const cmds: DrawCmd[] = [];

  const text = (x: number, y: number, size: number, bold: boolean, content: string, gray = 0) => {
    const font = bold ? '/F2' : '/F1';
    cmds.push(`${gray.toFixed(2)} g BT ${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${sanitizePdfText(content)}) Tj ET`);
  };

  const rectFill = (x: number, y: number, w: number, h: number, r: number, g: number, b: number) => {
    cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${x} ${y} ${w} ${h} re f`);
  };

  const rectStroke = (x: number, y: number, w: number, h: number, lw = 0.75, gray = 0.8) => {
    cmds.push(`${lw} w ${gray.toFixed(2)} G ${x} ${y} ${w} ${h} re S`);
  };

  const line = (x1: number, y1: number, x2: number, y2: number, lw = 0.75, gray = 0.82) => {
    cmds.push(`${lw} w ${gray.toFixed(2)} G ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Top athletic dark header bar (#111315) + accent rule (#C83812)
  rectFill(0, H - 110, W, 110, 0.067, 0.075, 0.082);
  rectFill(0, H - 116, W, 6, 0.784, 0.220, 0.071);

  cmds.push('1 1 1 rg');
  cmds.push(`BT /F2 22 Tf 1 0 0 1 42 ${H - 52} Tm (FAIR RUNNING CLUB) Tj ET`);
  cmds.push(`BT /F1 10 Tf 1 0 0 1 42 ${H - 72} Tm (Padang, Sumatera Barat  |  Instagram: @fairrunning) Tj ET`);
  cmds.push(`BT /F1 9 Tf 1 0 0 1 42 ${H - 88} Tm (GOR H. Agus Salim & UNP  |  Sistem Manajemen Keanggotaan) Tj ET`);

  cmds.push(`BT /F2 18 Tf 1 0 0 1 395 ${H - 52} Tm (INVOICE RESMI) Tj ET`);
  cmds.push(`BT /F2 10 Tf 1 0 0 1 395 ${H - 72} Tm (STATUS: LUNAS / PAID) Tj ET`);
  cmds.push(`BT /F1 9 Tf 1 0 0 1 395 ${H - 88} Tm (${sanitizePdfText(data.invoiceNumber)}) Tj ET`);

  // Metadata card
  let y = H - 155;
  rectFill(42, y - 62, W - 84, 68, 0.965, 0.961, 0.945);
  rectStroke(42, y - 62, W - 84, 68, 0.75, 0.85);

  text(56, y - 14, 9, true, 'NOMOR INVOICE', 0.35);
  text(56, y - 28, 11, true, data.invoiceNumber, 0.07);
  text(56, y - 44, 8, false, `Order ID: ${data.orderId}`, 0.35);

  text(310, y - 14, 9, true, 'TANGGAL PEMBAYARAN', 0.35);
  text(310, y - 28, 11, true, data.paidAt, 0.07);
  text(310, y - 44, 8, false, `Jenis: ${data.isRenewal ? 'Perpanjangan Paket' : 'Pendaftaran Baru'}`, 0.35);

  // Member details
  y = H - 255;
  text(42, y, 10, true, 'DITAGIHKAN KEPADA', 0.35);
  line(42, y - 6, W - 42, y - 6, 1, 0.15);
  text(42, y - 26, 13, true, data.memberName, 0.07);
  text(42, y - 44, 10, false, `Email: ${data.memberEmail}`, 0.25);
  text(42, y - 60, 10, false, `Jalur Keanggotaan: ${data.categoryLabel}`, 0.25);
  if (data.validUntil) {
    text(320, y - 44, 10, true, 'MASA AKTIF PAKET', 0.35);
    text(320, y - 60, 11, true, `Aktif s.d. ${data.validUntil}`, 0.07);
  }

  // Line items table
  y = H - 355;
  rectFill(42, y - 22, W - 84, 24, 0.067, 0.075, 0.082);
  cmds.push('1 1 1 rg');
  cmds.push(`BT /F2 9 Tf 1 0 0 1 54 ${y - 14} Tm (DESKRIPSI PAKET) Tj ET`);
  cmds.push(`BT /F2 9 Tf 1 0 0 1 320 ${y - 14} Tm (TIPE) Tj ET`);
  cmds.push(`BT /F2 9 Tf 1 0 0 1 445 ${y - 14} Tm (NOMINAL) Tj ET`);

  rectStroke(42, y - 82, W - 84, 60, 0.75, 0.85);
  text(54, y - 44, 11, true, `${data.categoryLabel} - ${data.packageName}`, 0.07);
  text(54, y - 62, 9, false, data.trainingMode, 0.35);
  text(320, y - 46, 9, false, data.billingLabel, 0.25);
  text(445, y - 46, 11, true, data.grossAmountFormatted, 0.07);

  // Total box
  y = H - 465;
  rectFill(310, y - 34, W - 352, 40, 0.965, 0.961, 0.945);
  rectStroke(310, y - 34, W - 352, 40, 1, 0.2);
  text(324, y - 16, 10, true, 'TOTAL LUNAS', 0.25);
  text(435, y - 16, 13, true, data.grossAmountFormatted, 0.07);

  // Payment Gateway details
  y = H - 535;
  text(42, y, 10, true, 'RINCIAN TRANSAKSI MIDTRANS', 0.35);
  line(42, y - 6, W - 42, y - 6, 0.75, 0.82);
  text(42, y - 24, 9, false, `Payment Gateway : Midtrans Snap`, 0.25);
  text(42, y - 40, 9, false, `Metode Bayar    : ${data.paymentMethod}`, 0.25);
  text(42, y - 56, 9, false, `Transaction ID  : ${data.transactionId}`, 0.25);
  text(42, y - 72, 9, false, `Status          : ${data.status}`, 0.25);

  // Footer
  line(42, 92, W - 42, 92, 0.75, 0.82);
  text(42, 74, 8, false, 'Dokumen ini diterbitkan otomatis oleh Fair Running Club Management System dan sah sebagai bukti pembayaran.', 0.4);
  text(42, 60, 8, false, 'Jadwal Rutin: Senin-Jumat GOR (06.00 WIB), Sabtu UNP (06.00 WIB), Sesi Sore Fleksibel GOR/UNP (16.00 WIB).', 0.4);
  text(42, 44, 8, true, 'FAIR RUNNING CLUB  |  BUKTI PEMBAYARAN ELEKTRONIK', 0.3);

  const streamContent = cmds.join('\n');
  const streamBytes = Buffer.byteLength(streamContent, 'utf8');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamBytes} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}
