import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { assignProgramSchema } from '@/modules/programs/schema';
import { assignProgram } from '@/modules/programs/service';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const programId = parsePositiveIntId(id, 'ID program');
    const body = await req.json();
    const input = assignProgramSchema.parse(body);
    const result = await assignProgram(programId, coach.id, input.member_ids, input.start_date);
    return jsonOk(
      {
        message: `Program dibagikan ke ${result.assignments.length} Member (${result.schedulesCreated} jadwal terbentuk).`,
        ...result,
      },
      undefined,
      201
    );
  } catch (err) {
    return jsonError(err);
  }
}
