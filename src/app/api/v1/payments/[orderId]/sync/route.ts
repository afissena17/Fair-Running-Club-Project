import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/errors';
import { syncPaymentWithMidtrans } from '@/modules/payments/service';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await context.params;
    const result = await syncPaymentWithMidtrans(decodeURIComponent(orderId));
    const message =
      result.status === 'Paid'
        ? 'Pembayaran terkonfirmasi lunas dari Midtrans. Akun Anda kini aktif dan siap login.'
        : result.status === 'Pending'
          ? 'Pembayaran masih menunggu penyelesaian di Midtrans. Selesaikan pembayaran pada popup Snap atau Midtrans Simulator, lalu cek status kembali.'
          : `Status transaksi Midtrans diperbarui menjadi ${result.status}.`;
    return jsonOk({ message, ...result });
  } catch (err) {
    return jsonError(err);
  }
}
