import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { parseProviderParam } from '@/modules/sportwatch/adapters/factory';
import { initiateConnect } from '@/modules/sportwatch/service';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  try {
    const member = await requireRole(UserRole.Member);
    const { provider: rawProvider } = await context.params;
    const provider = parseProviderParam(rawProvider);
    const result = await initiateConnect(member.id, provider);
    return jsonOk(result);
  } catch (err) {
    return jsonError(err);
  }
}
