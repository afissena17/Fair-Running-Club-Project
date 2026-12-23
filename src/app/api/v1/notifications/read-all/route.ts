import { requireAuth } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { markAllNotificationsRead } from '@/modules/notifications/service';

export async function PATCH() {
  try {
    const user = await requireAuth();
    const result = await markAllNotificationsRead(user.id);
    return jsonOk({ message: 'Semua notifikasi ditandai sudah dibaca.', ...result });
  } catch (err) {
    return jsonError(err);
  }
}
