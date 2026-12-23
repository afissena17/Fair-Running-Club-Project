import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId, updateMemberCategorySchema } from '@/modules/members/schema';
import { updateMemberCategory } from '@/modules/members/service';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const memberId = parsePositiveIntId(id, 'ID Member');
    const body = await req.json();
    const input = updateMemberCategorySchema.parse(body);

    const member = await updateMemberCategory(memberId, coach.id, input.category);
    return jsonOk({ message: `Kategori Member diperbarui menjadi ${input.category}.`, member });
  } catch (err) {
    return jsonError(err);
  }
}
