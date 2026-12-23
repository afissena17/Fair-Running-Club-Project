import { NextRequest } from 'next/server';
import { AccountStatus, MemberCategory, UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { AppError, jsonError, jsonOk } from '@/lib/errors';
import { manageableAccountStatusEnum, memberCategoryEnum } from '@/modules/members/schema';
import { listMembers } from '@/modules/members/service';

export async function GET(req: NextRequest) {
  try {
    await requireRole(UserRole.Coach);
    const rawCategory = req.nextUrl.searchParams.get('category');
    const rawStatus = req.nextUrl.searchParams.get('status');
    const q = req.nextUrl.searchParams.get('q') ?? undefined;

    let category: MemberCategory | undefined;
    if (rawCategory) {
      const parsed = memberCategoryEnum.safeParse(rawCategory);
      if (!parsed.success) {
        throw new AppError(400, 'INVALID_FILTER', 'Parameter kategori harus Atlet, PrivateRunners, atau Casis.');
      }
      category = parsed.data;
    }

    let status: AccountStatus | undefined;
    if (rawStatus) {
      const parsed = manageableAccountStatusEnum.safeParse(rawStatus);
      if (!parsed.success) {
        throw new AppError(400, 'INVALID_FILTER', 'Parameter status harus Active atau Inactive.');
      }
      status = parsed.data;
    }

    const members = await listMembers({ category, status, q });
    return jsonOk(members, { total: members.length });
  } catch (err) {
    return jsonError(err);
  }
}
