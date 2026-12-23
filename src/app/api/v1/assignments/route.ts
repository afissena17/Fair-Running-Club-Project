import { NextRequest } from 'next/server';
import { AssignmentStatus } from '@prisma/client';
import { requireAuth } from '@/lib/auth';
import { AppError, jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { listAssignments } from '@/modules/programs/service';

export async function GET(req: NextRequest) {
  try {
    const actor = await requireAuth();
    const sp = req.nextUrl.searchParams;
    const rawMemberId = sp.get('memberId');
    const memberId = rawMemberId ? parsePositiveIntId(rawMemberId, 'ID Member') : undefined;

    const rawStatus = sp.get('status');
    let status: AssignmentStatus | undefined;
    if (rawStatus) {
      if (!['Active', 'Paused', 'Completed', 'Cancelled'].includes(rawStatus)) {
        throw new AppError(400, 'INVALID_FILTER', 'Parameter status assignment tidak valid.');
      }
      status = rawStatus as AssignmentStatus;
    }

    const assignments = await listAssignments(actor, { memberId, status });
    return jsonOk(assignments, { total: assignments.length });
  } catch (err) {
    return jsonError(err);
  }
}
