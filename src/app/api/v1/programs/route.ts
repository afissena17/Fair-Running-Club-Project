import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { createProgramSchema } from '@/modules/programs/schema';
import { createProgram, listPrograms } from '@/modules/programs/service';

export async function GET() {
  try {
    await requireRole(UserRole.Coach);
    const programs = await listPrograms();
    return jsonOk(programs, { total: programs.length });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const coach = await requireRole(UserRole.Coach);
    const body = await req.json();
    const input = createProgramSchema.parse(body);
    const program = await createProgram(coach.id, input);
    return jsonOk({ message: 'Program latihan (Draft) berhasil dibuat.', program }, undefined, 201);
  } catch (err) {
    return jsonError(err);
  }
}
