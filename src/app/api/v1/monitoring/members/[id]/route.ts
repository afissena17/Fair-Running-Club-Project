import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { getMemberMonitoring } from '@/modules/monitoring/service';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const memberId = parsePositiveIntId(id, 'ID Member');
    const from = req.nextUrl.searchParams.get('from') ?? undefined;
    const to = req.nextUrl.searchParams.get('to') ?? undefined;
    const data = await getMemberMonitoring(memberId, from, to);
    return jsonOk(data);
  } catch (err) {
    return jsonError(err);
  }
}
