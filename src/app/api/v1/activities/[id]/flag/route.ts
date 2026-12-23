import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { flagActivitySchema } from '@/modules/activities/schema';
import { flagActivity } from '@/modules/activities/service';
import { parsePositiveIntId } from '@/modules/members/schema';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const activityId = parsePositiveIntId(id, 'ID aktivitas');
    const body = await req.json();
    const input = flagActivitySchema.parse(body);

    const activity = await flagActivity(activityId, coach.id, input.flag_reason);
    return jsonOk({
      message: 'Aktivitas berhasil ditandai (Flagged) tanpa menghapus riwayat.',
      activity,
    });
  } catch (err) {
    return jsonError(err);
  }
}
