import { NextRequest, NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import { getSessionUser } from '@/lib/auth';
import { AppError, jsonError } from '@/lib/errors';
import { buildInvoicePdfBuffer, verifyReceiptAccessToken } from '@/lib/pdf-invoice';
import { getInvoiceDataForDownload } from '@/modules/payments/service';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId: rawOrderId } = await context.params;
    const orderId = decodeURIComponent(rawOrderId);
    const token = req.nextUrl.searchParams.get('token') ?? '';

    const invoice = await getInvoiceDataForDownload(orderId);
    const hasValidToken = token.length > 0 && verifyReceiptAccessToken(orderId, token);

    if (!hasValidToken) {
      const user = await getSessionUser();
      if (!user) {
        throw new AppError(401, 'UNAUTHORIZED', 'Silakan login untuk mengunduh invoice.');
      }
      if (user.role !== UserRole.Coach && user.id !== invoice.ownerUserId) {
        throw new AppError(403, 'FORBIDDEN', 'Anda tidak memiliki akses ke invoice ini.');
      }
    }

    const pdfBuffer = buildInvoicePdfBuffer(invoice.pdf);
    const safeName = orderId.replace(/[^a-zA-Z0-9_-]/g, '_');

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Invoice-${safeName}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return jsonError(err);
  }
}
