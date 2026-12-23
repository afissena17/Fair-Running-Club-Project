import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { approveRegistration } from '@/modules/members/service';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const regId = parsePositiveIntId(id, 'ID pendaftaran');

    const result = await approveRegistration(regId, coach.id);
    return jsonOk({
      message: 'Pengajuan Atlet diterima dan akun Member telah aktif.',
      ...result,
    });
  } catch (err) {
    return jsonError(err);
  }
}
