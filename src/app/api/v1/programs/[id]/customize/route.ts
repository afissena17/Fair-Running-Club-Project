import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { customizeProgram } from '@/modules/programs/service';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const programId = parsePositiveIntId(id, 'ID program');
    const body = await req.json().catch(() => ({}));
    const customName = typeof body?.name === 'string' ? body.name : undefined;
    const program = await customizeProgram(programId, coach.id, customName);
    return jsonOk({ message: 'Salinan program kustom berhasil dibuat.', program }, undefined, 201);
  } catch (err) {
    return jsonError(err);
  }
}
