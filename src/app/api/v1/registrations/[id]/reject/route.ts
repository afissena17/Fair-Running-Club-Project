import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId, rejectRegistrationSchema } from '@/modules/members/schema';
import { rejectRegistration } from '@/modules/members/service';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const regId = parsePositiveIntId(id, 'ID pendaftaran');
    const body = await req.json();
    const input = rejectRegistrationSchema.parse(body);

    const result = await rejectRegistration(regId, coach.id, input.rejection_reason);
    return jsonOk({
      message: 'Pendaftaran ditolak.',
      ...result,
    });
  } catch (err) {
    return jsonError(err);
  }
}
