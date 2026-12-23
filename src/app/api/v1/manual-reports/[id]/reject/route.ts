import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { rejectManualReportSchema } from '@/modules/activities/schema';
import { rejectManualReport } from '@/modules/activities/service';
import { parsePositiveIntId } from '@/modules/members/schema';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const reportId = parsePositiveIntId(id, 'ID laporan');
    const body = await req.json();
    const input = rejectManualReportSchema.parse(body);

    const result = await rejectManualReport(reportId, coach.id, input.rejection_reason);
    return jsonOk({ message: 'Laporan manual ditolak.', ...result });
  } catch (err) {
    return jsonError(err);
  }
}
