import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { listNotifications } from '@/modules/notifications/service';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    const unreadOnly = req.nextUrl.searchParams.get('unreadOnly') === 'true';
    const data = await listNotifications(user.id, unreadOnly);
    return jsonOk(data.notifications, { unread_count: data.unreadCount });
  } catch (err) {
    return jsonError(err);
  }
}
