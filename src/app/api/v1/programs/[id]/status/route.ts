import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { updateProgramStatusSchema } from '@/modules/programs/schema';
import { updateProgramStatus } from '@/modules/programs/service';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const programId = parsePositiveIntId(id, 'ID program');
    const body = await req.json();
    const input = updateProgramStatusSchema.parse(body);
    const program = await updateProgramStatus(programId, input.status);
    return jsonOk({ message: `Status program master diperbarui menjadi ${input.status}.`, program });
  } catch (err) {
    return jsonError(err);
  }
}
