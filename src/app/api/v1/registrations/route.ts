import { NextRequest } from 'next/server';
import { MemberCategory, RegistrationStatus, UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { AppError, jsonError, jsonOk } from '@/lib/errors';
import { memberCategoryEnum, registrationStatusEnum } from '@/modules/members/schema';
import { listRegistrations } from '@/modules/members/service';

export async function GET(req: NextRequest) {
  try {
    await requireRole(UserRole.Coach);
    const rawStatus = req.nextUrl.searchParams.get('status');
    const rawCategory = req.nextUrl.searchParams.get('category');

    let status: RegistrationStatus | undefined;
    if (rawStatus) {
      const parsed = registrationStatusEnum.safeParse(rawStatus);
      if (!parsed.success) {
        throw new AppError(400, 'INVALID_FILTER', 'Parameter status harus Pending, Approved, atau Rejected.');
      }
      status = parsed.data;
    }

    let category: MemberCategory | undefined;
    if (rawCategory) {
      const parsed = memberCategoryEnum.safeParse(rawCategory);
      if (!parsed.success) {
        throw new AppError(400, 'INVALID_FILTER', 'Parameter kategori harus Atlet, PrivateRunners, atau Casis.');
      }
      category = parsed.data;
    }

    const registrations = await listRegistrations(status, category);
    return jsonOk(registrations, { total: registrations.length });
  } catch (err) {
    return jsonError(err);
  }
}
