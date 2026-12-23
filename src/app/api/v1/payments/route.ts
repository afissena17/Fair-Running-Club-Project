import { NextRequest } from 'next/server';
import { PaymentStatus, UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { AppError, jsonError, jsonOk } from '@/lib/errors';
import { paymentStatusEnum } from '@/modules/payments/schema';
import { listPaymentsForCoach } from '@/modules/payments/service';

export async function GET(req: NextRequest) {
  try {
    await requireRole(UserRole.Coach);
    const rawStatus = req.nextUrl.searchParams.get('status');
    let status: PaymentStatus | undefined;
    if (rawStatus) {
      const parsed = paymentStatusEnum.safeParse(rawStatus);
      if (!parsed.success) {
        throw new AppError(400, 'INVALID_FILTER', 'Parameter status pembayaran tidak valid.');
      }
      status = parsed.data;
    }
    const payments = await listPaymentsForCoach(status);
    return jsonOk(payments, { total: payments.length });
  } catch (err) {
    return jsonError(err);
  }
}

