import { NextRequest } from 'next/server';
import { createSessionCookie } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { loginSchema } from '@/modules/auth/schema';
import { loginUser } from '@/modules/auth/service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = loginSchema.parse(body);
    const user = await loginUser(input);
    await createSessionCookie(user.id, user.role);
    return jsonOk({ user });
  } catch (err) {
    return jsonError(err);
  }
}
