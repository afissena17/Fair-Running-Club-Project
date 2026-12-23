import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { disconnectConnection } from '@/modules/sportwatch/service';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const member = await requireRole(UserRole.Member);
    const { id } = await context.params;
    const connectionId = parsePositiveIntId(id, 'ID koneksi');
    const result = await disconnectConnection(connectionId, member);
    return jsonOk({
      message: `Koneksi ${result.provider} diputus. ${result.preservedActivitiesCount} aktivitas tersimpan tetap aman.`,
      ...result,
    });
  } catch (err) {
    return jsonError(err);
  }
}
