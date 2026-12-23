import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { listSchedules } from '@/modules/programs/service';

export async function GET(req: NextRequest) {
  try {
    const actor = await requireAuth();
    const sp = req.nextUrl.searchParams;
    const rawAssignmentId = sp.get('assignmentId');
    const assignmentId = rawAssignmentId ? parsePositiveIntId(rawAssignmentId, 'ID assignment') : undefined;
    const from = sp.get('from') ?? undefined;
    const to = sp.get('to') ?? undefined;

    const schedules = await listSchedules(actor, { assignmentId, from, to });
    return jsonOk(schedules, { total: schedules.length });
  } catch (err) {
    return jsonError(err);
  }
}
