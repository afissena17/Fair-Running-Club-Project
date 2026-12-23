import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId, updateMemberStatusSchema } from '@/modules/members/schema';
import { updateMemberStatus } from '@/modules/members/service';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const memberId = parsePositiveIntId(id, 'ID Member');
    const body = await req.json();
    const input = updateMemberStatusSchema.parse(body);

    const member = await updateMemberStatus(memberId, input.account_status);
    return jsonOk({ message: `Status akun diperbarui menjadi ${input.account_status}.`, member });
  } catch (err) {
    return jsonError(err);
  }
}
