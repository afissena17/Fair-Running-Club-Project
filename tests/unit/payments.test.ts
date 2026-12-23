import { describe, expect, it } from 'vitest';
import {
  computeMidtransSignature,
  getMidtransConfig,
  verifyMidtransSignature,
} from '@/modules/payments/midtrans';
import { mapMidtransStatus, midtransWebhookSchema } from '@/modules/payments/schema';

describe('Midtrans official Snap config, signature & status mapping', () => {
  it('never enters simulation mode and exposes official Snap URLs', () => {
    const prevMode = process.env.MIDTRANS_MODE;
    const prevServer = process.env.MIDTRANS_SERVER_KEY;
    const prevClient = process.env.MIDTRANS_CLIENT_KEY;
    try {
      process.env.MIDTRANS_MODE = 'sandbox';
      delete process.env.MIDTRANS_SERVER_KEY;
      delete process.env.MIDTRANS_CLIENT_KEY;

      const cfg = getMidtransConfig();
      expect(cfg.isSimulation).toBe(false);
      expect(cfg.isConfigured).toBe(false);
      expect(cfg.snapJsUrl).toBe('https://app.sandbox.midtrans.com/snap/snap.js');
      expect(cfg.simulatorUrl).toBe('https://simulator.sandbox.midtrans.com/');

      process.env.MIDTRANS_SERVER_KEY = 'SB-Mid-server-TEST';
      process.env.MIDTRANS_CLIENT_KEY = 'SB-Mid-client-TEST';
      const configured = getMidtransConfig();
      expect(configured.isConfigured).toBe(true);
    } finally {
      if (prevMode === undefined) delete process.env.MIDTRANS_MODE;
      else process.env.MIDTRANS_MODE = prevMode;
      if (prevServer === undefined) delete process.env.MIDTRANS_SERVER_KEY;
      else process.env.MIDTRANS_SERVER_KEY = prevServer;
      if (prevClient === undefined) delete process.env.MIDTRANS_CLIENT_KEY;
      else process.env.MIDTRANS_CLIENT_KEY = prevClient;
    }
  });

  it('computes and verifies valid SHA-512 webhook signature', () => {
    const orderId = 'FRC-20261223-10-ABCDEF';
    const statusCode = '200';
    const grossAmount = '800000.00';
    const serverKey = 'SB-Mid-server-TESTKEY';

    const sig = computeMidtransSignature(orderId, statusCode, grossAmount, serverKey);
    expect(sig).toMatch(/^[a-f0-9]{128}$/);
    expect(verifyMidtransSignature(orderId, statusCode, grossAmount, sig, serverKey)).toBe(true);
    expect(verifyMidtransSignature(orderId, statusCode, '500000.00', sig, serverKey)).toBe(false);
    expect(verifyMidtransSignature(orderId, statusCode, grossAmount, 'deadbeef', serverKey)).toBe(false);
  });

  it('maps Midtrans transaction_status values accurately', () => {
    expect(mapMidtransStatus('settlement')).toBe('Paid');
    expect(mapMidtransStatus('capture', 'accept')).toBe('Paid');
    expect(mapMidtransStatus('capture', 'challenge')).toBe('Pending');
    expect(mapMidtransStatus('pending')).toBe('Pending');
    expect(mapMidtransStatus('expire')).toBe('Expired');
    expect(mapMidtransStatus('cancel')).toBe('Cancelled');
    expect(mapMidtransStatus('deny')).toBe('Failed');
    expect(mapMidtransStatus('failure')).toBe('Failed');
  });

  it('validates Midtrans webhook payload schema', () => {
    const parsed = midtransWebhookSchema.parse({
      order_id: 'FRC-1',
      status_code: '200',
      gross_amount: 850000,
      signature_key: 'abc',
      transaction_status: 'settlement',
      payment_type: 'qris',
    });
    expect(parsed.gross_amount).toBe('850000');
  });
});
