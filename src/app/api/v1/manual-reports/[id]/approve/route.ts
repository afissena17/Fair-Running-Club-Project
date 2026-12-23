import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { approveManualReport } from '@/modules/activities/service';
import { parsePositiveIntId } from '@/modules/members/schema';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const reportId = parsePositiveIntId(id, 'ID laporan');
    const result = await approveManualReport(reportId, coach.id);
    return jsonOk({
      message: 'Laporan manual disetujui dan masuk ke Riwayat Aktivitas resmi.',
      ...result,
    });
  } catch (err) {
    return jsonError(err);
  }
}
