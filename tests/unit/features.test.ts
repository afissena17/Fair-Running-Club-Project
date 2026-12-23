import { describe, expect, it } from 'vitest';
import { buildCsv } from '@/lib/csv';
import {
  buildInvoicePdfBuffer,
  createReceiptAccessToken,
  verifyReceiptAccessToken,
} from '@/lib/pdf-invoice';
import { hashResetToken } from '@/modules/auth/password-reset';
import { computeWeeklyTrends } from '@/modules/monitoring/schema';
import { normalizeIndonesianPhone } from '@/modules/notifications/outbound';

describe('Six features unit tests (invoice PDF, CSV, trends, WA/Email, reset token)', () => {
  it('generates valid PDF 1.4 invoice buffer with invoice number and EOF marker', () => {
    const buf = buildInvoicePdfBuffer({
      invoiceNumber: 'INV/FRC/202612/00001',
      orderId: 'FRC-TEST-001',
      status: 'LUNAS (Paid)',
      paidAt: '23/12/2026 14.00',
      memberName: 'Budi Santoso',
      memberEmail: 'budi@example.com',
      categoryLabel: 'Private Runners',
      packageName: 'Paket Dasar',
      billingLabel: 'Per bulan',
      trainingMode: 'Offline, tanpa strength training',
      isRenewal: false,
      grossAmountFormatted: 'Rp 800.000',
      paymentMethod: 'QRIS',
      transactionId: 'tx-12345',
      validUntil: '22 Januari 2027',
    });
    const text = buf.toString('utf8');
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text.includes('INV/FRC/202612/00001')).toBe(true);
    expect(text.includes('Budi Santoso')).toBe(true);
    expect(text.trim().endsWith('%%EOF')).toBe(true);
  });

  it('signs and verifies receipt download token securely', () => {
    const secret = 'unit-test-receipt-secret-123456';
    const token = createReceiptAccessToken('FRC-ORD-1', secret);
    expect(verifyReceiptAccessToken('FRC-ORD-1', token, secret)).toBe(true);
    expect(verifyReceiptAccessToken('FRC-ORD-2', token, secret)).toBe(false);
    expect(verifyReceiptAccessToken('FRC-ORD-1', token + 'x', secret)).toBe(false);
  });

  it('builds UTF-8 BOM RFC-4180 CSV with safe quoting', () => {
    const csv = buildCsv(['Nama', 'Catatan'], [['Budi, S.Kom', 'Paket "Lengkap"']]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('"Budi, S.Kom","Paket ""Lengkap"""');
  });

  it('buckets 8 consecutive weekly trends and computes average pace', () => {
    const nowRef = new Date('2026-12-23T08:00:00Z');
    const trends = computeWeeklyTrends(
      [
        { activityDate: '2026-12-22T06:00:00Z', distance: 10, duration: 60 },
        { activityDate: '2026-12-21T06:00:00Z', distance: 5, duration: 25 },
      ],
      8,
      nowRef
    );
    expect(trends).toHaveLength(8);
    const current = trends[trends.length - 1];
    expect(current.totalDistanceKm).toBe(15);
    expect(current.totalDurationMin).toBe(85);
    expect(current.activityCount).toBe(2);
    expect(current.avgPace).toBeCloseTo(5.5, 1);
  });

  it('normalizes Indonesian phone numbers to 62xxx format', () => {
    expect(normalizeIndonesianPhone('0812-3456-7890')).toBe('6281234567890');
    expect(normalizeIndonesianPhone('+62 812 3456 7890')).toBe('6281234567890');
    expect(normalizeIndonesianPhone('81234567890')).toBe('6281234567890');
    expect(normalizeIndonesianPhone('123')).toBeNull();
  });

  it('hashes password reset tokens deterministically with SHA-256', () => {
    const h1 = hashResetToken('abc123token');
    const h2 = hashResetToken('abc123token');
    expect(h1).toMatch(/^[a-f0-9]{64}$/);
    expect(h1).toBe(h2);
  });
});
