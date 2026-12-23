import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { getManualReportDetail } from '@/modules/activities/service';
import { parsePositiveIntId } from '@/modules/members/schema';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAuth();
    const { id } = await context.params;
    const reportId = parsePositiveIntId(id, 'ID laporan');
    const report = await getManualReportDetail(reportId, actor);
    return jsonOk(report);
  } catch (err) {
    return jsonError(err);
  }
}
