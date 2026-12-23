import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { getMemberDashboardSummary } from '@/modules/monitoring/service';

export async function GET() {
  try {
    const member = await requireRole(UserRole.Member);
    const data = await getMemberDashboardSummary(member.id);
    return jsonOk(data);
  } catch (err) {
    return jsonError(err);
  }
}
