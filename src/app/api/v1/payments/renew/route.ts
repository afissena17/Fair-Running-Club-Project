import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { z } from 'zod';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { createPackageRenewal } from '@/modules/payments/service';

const renewSchema = z.object({
  package_code: z.string().trim().max(50).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const member = await requireRole(UserRole.Member);
    const body = await req.json().catch(() => ({}));
    const input = renewSchema.parse(body);
    const result = await createPackageRenewal(member.id, input.package_code);
    return jsonOk(
      {
        message: 'Tagihan perpanjangan paket dibuat. Lanjutkan ke popup Midtrans Snap.',
        ...result,
      },
      undefined,
      201
    );
  } catch (err) {
    return jsonError(err);
  }
}
