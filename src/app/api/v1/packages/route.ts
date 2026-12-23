import { NextRequest } from 'next/server';
import { MemberCategory } from '@prisma/client';
import { AppError, jsonError, jsonOk } from '@/lib/errors';
import { memberCategoryEnum } from '@/modules/members/schema';
import { listActivePackages } from '@/modules/payments/service';

export async function GET(req: NextRequest) {
  try {
    const rawCat = req.nextUrl.searchParams.get('category');
    let category: MemberCategory | undefined;
    if (rawCat) {
      const parsed = memberCategoryEnum.safeParse(rawCat);
      if (!parsed.success) {
        throw new AppError(400, 'INVALID_FILTER', 'Parameter kategori harus Atlet, PrivateRunners, atau Casis.');
      }
      category = parsed.data;
    }
    const packages = await listActivePackages(category);
    return jsonOk(packages, { total: packages.length });
  } catch (err) {
    return jsonError(err);
  }
}

