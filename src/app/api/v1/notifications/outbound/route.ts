import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import {
  getOutboundConfigStatus,
  listExternalNotificationLogs,
} from '@/modules/notifications/outbound';

export async function GET() {
  try {
    await requireRole(UserRole.Coach);
    const [config, logs] = await Promise.all([
      Promise.resolve(getOutboundConfigStatus()),
      listExternalNotificationLogs(40),
    ]);
    return jsonOk({ config, logs });
  } catch (err) {
    return jsonError(err);
  }
}
