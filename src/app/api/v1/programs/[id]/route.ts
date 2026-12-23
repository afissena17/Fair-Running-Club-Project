import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { updateProgramSchema } from '@/modules/programs/schema';
import { updateProgram } from '@/modules/programs/service';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const programId = parsePositiveIntId(id, 'ID program');
    const body = await req.json();
    const input = updateProgramSchema.parse(body);
    const program = await updateProgram(programId, input);
    return jsonOk({ message: 'Program latihan berhasil diperbarui.', program });
  } catch (err) {
    return jsonError(err);
  }
}
