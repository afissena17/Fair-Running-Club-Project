import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { syncConnection } from '@/modules/sportwatch/service';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const member = await requireRole(UserRole.Member);
    const { id } = await context.params;
    const connectionId = parsePositiveIntId(id, 'ID koneksi');
    const result = await syncConnection(connectionId, member);
    return jsonOk({
      message: `Sinkronisasi selesai: ${result.imported_count} aktivitas baru, ${result.skipped_duplicates} duplikat dilewati.`,
      ...result,
    });
  } catch (err) {
    return jsonError(err);
  }
}
