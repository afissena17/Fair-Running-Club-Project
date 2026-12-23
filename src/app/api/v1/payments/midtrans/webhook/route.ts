import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/errors';
import { midtransWebhookSchema } from '@/modules/payments/schema';
import { handleMidtransWebhook } from '@/modules/payments/service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const payload = midtransWebhookSchema.parse(body);
    const result = await handleMidtransWebhook(payload);
    return jsonOk({
      message: 'Notifikasi webhook Midtrans berhasil diproses.',
      ...result,
    });
  } catch (err) {
    return jsonError(err);
  }
}

