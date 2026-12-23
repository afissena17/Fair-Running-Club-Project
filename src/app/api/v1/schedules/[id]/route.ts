import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { updateScheduleStatusSchema } from '@/modules/programs/schema';
import { updateScheduleStatus } from '@/modules/programs/service';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAuth();
    const { id } = await context.params;
    const scheduleId = parsePositiveIntId(id, 'ID jadwal');
    const body = await req.json();
    const input = updateScheduleStatusSchema.parse(body);

    const schedule = await updateScheduleStatus(scheduleId, actor, input);
    return jsonOk({ message: `Status jadwal diperbarui menjadi ${input.status}.`, schedule });
  } catch (err) {
    return jsonError(err);
  }
}
