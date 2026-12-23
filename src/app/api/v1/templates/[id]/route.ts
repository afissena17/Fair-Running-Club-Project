import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { updateTemplateSchema } from '@/modules/programs/schema';
import { updateTemplate } from '@/modules/programs/service';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(UserRole.Coach);
    const { id } = await context.params;
    const templateId = parsePositiveIntId(id, 'ID template');
    const body = await req.json();
    const input = updateTemplateSchema.parse(body);
    const template = await updateTemplate(templateId, input);
    return jsonOk({ message: 'Template program diperbarui.', template });
  } catch (err) {
    return jsonError(err);
  }
}
