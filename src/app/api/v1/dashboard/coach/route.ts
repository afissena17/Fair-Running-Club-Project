import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { getCoachDashboardSummary } from '@/modules/monitoring/service';

export async function GET() {
  try {
    await requireRole(UserRole.Coach);
    const data = await getCoachDashboardSummary();
    return jsonOk(data);
  } catch (err) {
    return jsonError(err);
  }
}
