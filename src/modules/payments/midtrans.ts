import crypto from 'crypto';
import { AppError } from '@/lib/errors';

export type MidtransMode = 'sandbox' | 'production';

export interface MidtransConfig {
  mode: MidtransMode;
  isSimulation: false;
  isConfigured: boolean;
  serverKey: string;
  clientKey: string;
  snapBaseUrl: string;
  coreApiBaseUrl: string;
  snapJsUrl: string;
  simulatorUrl: string | null;
}

export function getMidtransConfig(): MidtransConfig {
  const rawMode = (process.env.MIDTRANS_MODE ?? 'sandbox').trim().toLowerCase();
  const mode: MidtransMode = rawMode === 'production' ? 'production' : 'sandbox';
  const serverKey = (process.env.MIDTRANS_SERVER_KEY ?? '').trim();
  const clientKey = (process.env.MIDTRANS_CLIENT_KEY ?? '').trim();
  const isProd = mode === 'production';

  return {
    mode,
    isSimulation: false,
    isConfigured: serverKey.length > 0 && clientKey.length > 0,
    serverKey,
    clientKey,
    snapBaseUrl: isProd ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com',
    coreApiBaseUrl: isProd ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com',
    snapJsUrl: isProd
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js',
    simulatorUrl: isProd ? null : 'https://simulator.sandbox.midtrans.com/',
  };
}

export function assertMidtransConfigured(cfg: MidtransConfig = getMidtransConfig()): MidtransConfig {
  if (!cfg.isConfigured) {
    throw new AppError(
      503,
      'MIDTRANS_NOT_CONFIGURED',
      'Kredensial Midtrans belum dikonfigurasi. Isi MIDTRANS_MODE=sandbox, MIDTRANS_SERVER_KEY, dan MIDTRANS_CLIENT_KEY di file .env (ambil dari dashboard.sandbox.midtrans.com > Settings > Access Keys), lalu restart server.'
    );
  }
  return cfg;
}

export function computeMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  serverKey: string
): string {
  return crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex');
}

export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string,
  serverKey: string
): boolean {
  const expected = computeMidtransSignature(orderId, statusCode, grossAmount, serverKey);
  const a = Buffer.from(signatureKey.trim().toLowerCase(), 'utf8');
  const b = Buffer.from(expected.toLowerCase(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export interface CreateSnapInput {
  orderId: string;
  grossAmount: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  itemId: string;
  itemName: string;
  finishUrl: string;
}

export interface CreateSnapResult {
  snapToken: string;
  snapRedirectUrl: string;
  isSimulation: false;
}

export async function createSnapTransaction(input: CreateSnapInput): Promise<CreateSnapResult> {
  const cfg = assertMidtransConfigured();
  const authHeader = Buffer.from(`${cfg.serverKey}:`).toString('base64');

  const res = await fetch(`${cfg.snapBaseUrl}/snap/v1/transactions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Basic ${authHeader}`,
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: input.orderId,
        gross_amount: input.grossAmount,
      },
      item_details: [
        {
          id: input.itemId,
          price: input.grossAmount,
          quantity: 1,
          name: input.itemName.slice(0, 50),
        },
      ],
      customer_details: {
        first_name: input.customerName.slice(0, 60),
        email: input.customerEmail,
        ...(input.customerPhone ? { phone: input.customerPhone } : {}),
      },
      callbacks: {
        finish: input.finishUrl,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new AppError(
      502,
      'MIDTRANS_SNAP_ERROR',
      `Gagal membuat transaksi Midtrans Snap (HTTP ${res.status}). Periksa kembali Server Key & mode MIDTRANS_MODE Anda. ${errText.slice(0, 200)}`
    );
  }

  const json = (await res.json()) as { token?: string; redirect_url?: string };
  if (!json.token || !json.redirect_url) {
    throw new AppError(
      502,
      'MIDTRANS_INVALID_RESPONSE',
      'Respon Midtrans Snap tidak menyertakan token atau redirect_url.'
    );
  }

  return {
    snapToken: json.token,
    snapRedirectUrl: json.redirect_url,
    isSimulation: false,
  };
}

export async function fetchMidtransTransactionStatus(orderId: string): Promise<{
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
  transaction_id?: string;
  gross_amount?: string;
  raw: Record<string, unknown>;
}> {
  const cfg = assertMidtransConfigured();
  const authHeader = Buffer.from(`${cfg.serverKey}:`).toString('base64');

  const res = await fetch(`${cfg.coreApiBaseUrl}/v2/${encodeURIComponent(orderId)}/status`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Basic ${authHeader}`,
    },
    cache: 'no-store',
  });

  const raw = (await res.json().catch(() => ({}))) as Record<string, unknown>;

  // Midtrans returns 404 when Snap token exists but user has not chosen a payment method yet
  if (res.status === 404 || String(raw.status_code ?? '') === '404') {
    return {
      transaction_status: 'pending',
      raw,
    };
  }

  if (!res.ok) {
    throw new AppError(
      502,
      'MIDTRANS_STATUS_ERROR',
      `Gagal memeriksa status Midtrans (HTTP ${res.status}).`
    );
  }

  return {
    transaction_status: String(raw.transaction_status ?? 'pending'),
    fraud_status: raw.fraud_status ? String(raw.fraud_status) : undefined,
    payment_type: raw.payment_type ? String(raw.payment_type) : undefined,
    transaction_id: raw.transaction_id ? String(raw.transaction_id) : undefined,
    gross_amount: raw.gross_amount ? String(raw.gross_amount) : undefined,
    raw,
  };
}
