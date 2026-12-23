import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { assertNoForbiddenProfileFields, updateMyProfileSchema } from '@/modules/members/schema';
import { getMyProfile, updateMyProfile } from '@/modules/members/service';

export async function GET() {
  try {
    const member = await requireRole(UserRole.Member);
    const profile = await getMyProfile(member.id);
    return jsonOk(profile);
  } catch (err) {
    return jsonError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const member = await requireRole(UserRole.Member);
    const body = await req.json();
    // Explicit 403 guard against privilege/category/status escalation (FR-06, BR-03, BR-05)
    assertNoForbiddenProfileFields(body);
    const input = updateMyProfileSchema.parse(body);
    const profile = await updateMyProfile(member.id, input);
    return jsonOk({ message: 'Profil berhasil diperbarui.', profile });
  } catch (err) {
    return jsonError(err);
  }
}
