import { NextRequest, NextResponse } from 'next/server';
import { PaymentStatus, UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { formatCategoryShort } from '@/lib/club-info';
import { buildCsv } from '@/lib/csv';
import { jsonError } from '@/lib/errors';
import { paymentStatusEnum } from '@/modules/payments/schema';
import { listPaymentsForCoach } from '@/modules/payments/service';

export async function GET(req: NextRequest) {
  try {
    await requireRole(UserRole.Coach);
    const rawStatus = req.nextUrl.searchParams.get('status');
    let status: PaymentStatus | undefined;
    if (rawStatus && rawStatus !== 'All') {
      const parsed = paymentStatusEnum.safeParse(rawStatus);
      if (parsed.success) status = parsed.data;
    }

    const rows = await listPaymentsForCoach(status);
    const csv = buildCsv(
      ['Invoice', 'Order ID', 'Jenis', 'Nama Member', 'Email', 'Jalur', 'Paket', 'Nominal IDR', 'Metode', 'Status', 'Waktu Lunas'],
      rows.map((r) => [
        r.invoiceNumber || '-',
        r.orderId,
        r.isRenewal ? 'Perpanjangan' : 'Pendaftaran',
        r.user.name,
        r.user.email,
        formatCategoryShort(r.package.category),
        r.package.name,
        r.grossAmount,
        r.paymentType || '-',
        r.status,
        r.paidAt ? new Date(r.paidAt).toLocaleString('id-ID') : '-',
      ])
    );

    const stamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="Rekap-Pembayaran-FRC-${stamp}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return jsonError(err);
  }
}
