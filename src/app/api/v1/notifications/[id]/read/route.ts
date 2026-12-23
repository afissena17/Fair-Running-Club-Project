import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { markNotificationRead } from '@/modules/notifications/service';

export async function PATCH(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const notifId = parsePositiveIntId(id, 'ID notifikasi');
    const updated = await markNotificationRead(notifId, user.id);
    return jsonOk({ notification: updated });
  } catch (err) {
    return jsonError(err);
  }
}
