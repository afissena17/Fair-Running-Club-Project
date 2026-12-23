import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireAuth, requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { createEvaluationSchema } from '@/modules/monitoring/schema';
import { createEvaluation, listEvaluations } from '@/modules/monitoring/service';

export async function GET(req: NextRequest) {
  try {
    const actor = await requireAuth();
    const rawMemberId = req.nextUrl.searchParams.get('memberId');
    const memberId = rawMemberId ? parsePositiveIntId(rawMemberId, 'ID Member') : undefined;
    const rows = await listEvaluations(actor, memberId);
    return jsonOk(rows, { total: rows.length });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const coach = await requireRole(UserRole.Coach);
    const body = await req.json();
    const input = createEvaluationSchema.parse(body);
    const evaluation = await createEvaluation(coach.id, input);
    return jsonOk({ message: 'Catatan evaluasi disimpan dan notifikasi dikirim ke Member.', evaluation }, undefined, 201);
  } catch (err) {
    return jsonError(err);
  }
}
