import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { updateAssignmentStatusSchema } from '@/modules/programs/schema';
import { updateAssignmentStatus } from '@/modules/programs/service';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const assignmentId = parsePositiveIntId(id, 'ID assignment');
    const body = await req.json();
    const input = updateAssignmentStatusSchema.parse(body);

    const result = await updateAssignmentStatus(assignmentId, input.status, input.shift_schedule);
    return jsonOk({
      message:
        result.shiftedDays > 0
          ? `Program dilanjutkan & jadwal tersisa digeser +${result.shiftedDays} hari.`
          : `Status assignment diperbarui menjadi ${input.status}.`,
      assignment: result,
    });
  } catch (err) {
    return jsonError(err);
  }
}
