import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { getActivityDetail } from '@/modules/activities/service';
import { parsePositiveIntId } from '@/modules/members/schema';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAuth();
    const { id } = await context.params;
    const activityId = parsePositiveIntId(id, 'ID aktivitas');
    const activity = await getActivityDetail(activityId, actor);
    return jsonOk(activity);
  } catch (err) {
    return jsonError(err);
  }
}
