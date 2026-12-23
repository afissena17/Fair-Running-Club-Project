import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/errors';
import { getPaymentCheckoutByOrderId } from '@/modules/payments/service';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await context.params;
    const checkout = await getPaymentCheckoutByOrderId(decodeURIComponent(orderId));
    return jsonOk(checkout);
  } catch (err) {
    return jsonError(err);
  }
}

