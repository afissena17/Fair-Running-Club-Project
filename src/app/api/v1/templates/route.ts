import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { createTemplateSchema } from '@/modules/programs/schema';
import { createTemplate, listTemplates } from '@/modules/programs/service';

export async function GET() {
  try {
    await requireRole(UserRole.Coach);
    const templates = await listTemplates();
    return jsonOk(templates, { total: templates.length });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const coach = await requireRole(UserRole.Coach);
    const body = await req.json();
    const input = createTemplateSchema.parse(body);
    const template = await createTemplate(coach.id, input);
    return jsonOk({ message: 'Template program berhasil dibuat.', template }, undefined, 201);
  } catch (err) {
    return jsonError(err);
  }
}
