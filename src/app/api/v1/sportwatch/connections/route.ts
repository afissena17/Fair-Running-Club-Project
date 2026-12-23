import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { listConnections } from '@/modules/sportwatch/service';

export async function GET() {
  try {
    const member = await requireRole(UserRole.Member);
    const data = await listConnections(member.id);
    return jsonOk(data);
  } catch (err) {
    return jsonError(err);
  }
}
